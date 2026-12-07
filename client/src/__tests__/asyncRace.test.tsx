import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function createDeferredResponse() {
  let resolve!: (res: Response) => void;
  let reject!: (err: unknown) => void;
  const promise = new Promise<Response>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function buildHealthResponse(timestamp = new Date().toISOString()) {
  return new Response(
    JSON.stringify({
      status: 'ok',
      service: 'cyberrakshak-api',
      version: '0.1.0',
      environment: 'test',
      timestamp,
      uptimeSeconds: 3.0,
      checks: { api: 'up', geminiConfigured: true },
    }),
    { status: 200, headers: { 'Content-Type': 'application/json' } }
  );
}

function buildReportResponse(headline: string) {
  return new Response(
    JSON.stringify({
      analysisId: `report-${headline}`,
      analyzedAt: new Date().toISOString(),
      model: 'gemini-3.5-flash-lite',
      analysisStatus: 'complete',
      analysisSource: 'gemini_and_local_rules',
      riskLevel: 'high',
      scamCategory: 'phishing',
      headline,
      summary: 'Test summary.',
      inputTypes: ['text'],
      verifiedFacts: [],
      suspiciousIndicators: ['Urgency'],
      evidence: [
        {
          id: 'ev-1',
          origin: 'local_rule',
          sourceType: 'deterministic_rule',
          aiExtracted: false,
          title: 'Urgency',
          detail: 'Test detail.',
          severity: 'high',
        },
      ],
      recommendedActions: [
        {
          priority: 'recommended',
          category: 'verification',
          source: 'deterministic_recovery_engine',
          action: 'Verify independently.',
          rationale: 'Prevents phishing.',
        },
      ],
      urgency: 'high',
      uncertaintyNotes: [],
      limitations: ['Qualitative triage only.'],
      userContext: { situation: 'received_only', language: 'en' },
    }),
    { status: 200, headers: { 'Content-Type': 'application/json' } }
  );
}

describe('Async abort & stale-request protection', () => {
  it('aborts in-flight threat scans on Clear / Reset so delayed responses cannot repopulate cleared reports', async () => {
    const firstScan = createDeferredResponse();
    let capturedSignal: AbortSignal | undefined;

    vi.spyOn(globalThis, 'fetch').mockImplementation((input, init) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.endsWith('/api/health')) {
        return Promise.resolve(buildHealthResponse());
      }
      if (url.endsWith('/api/analyze/multimodal')) {
        capturedSignal = init?.signal ?? undefined;
        return firstScan.promise;
      }
      return Promise.resolve(new Response('Not Found', { status: 404 }));
    });

    render(<App />);

    fireEvent.click(
      screen.getByRole('button', { name: /load sample phishing sms/i })
    );
    fireEvent.click(
      screen.getByRole('button', { name: /analyze with cyberrakshak ai/i })
    );

    expect(screen.getByText(/analyzing submitted evidence/i)).toBeInTheDocument();
    expect(capturedSignal?.aborted).toBe(false);

    // Clear while scan is still pending
    fireEvent.click(screen.getByRole('button', { name: /clear \/ reset/i }));
    expect(capturedSignal?.aborted).toBe(true);
    expect(
      screen.queryByText(/analyzing submitted evidence/i)
    ).not.toBeInTheDocument();

    // Even if the underlying promise resolves late, the cleared report stays absent
    await act(async () => {
      firstScan.resolve(buildReportResponse('Stale ghost report headline'));
      await Promise.resolve();
    });

    expect(
      screen.queryByText('Stale ghost report headline')
    ).not.toBeInTheDocument();
  });

  it('aborts earlier emergency recovery requests so out-of-order responses never overwrite newer selections', async () => {
    const firstRecovery = createDeferredResponse();
    const secondRecovery = createDeferredResponse();
    let callCount = 0;
    let firstSignal: AbortSignal | undefined;

    vi.spyOn(globalThis, 'fetch').mockImplementation((input, init) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.endsWith('/api/health')) {
        return Promise.resolve(buildHealthResponse());
      }
      if (url.endsWith('/api/analyze/recovery')) {
        callCount += 1;
        if (callCount === 1) {
          firstSignal = init?.signal ?? undefined;
          return firstRecovery.promise;
        }
        return secondRecovery.promise;
      }
      return Promise.resolve(new Response('Not Found', { status: 404 }));
    });

    render(<App />);

    fireEvent.click(
      screen.getByRole('radio', { name: /only received suspicious content/i })
    );
    fireEvent.click(
      screen.getByRole('radio', { name: /already transferred money/i })
    );

    expect(firstSignal?.aborted).toBe(true);

    // Resolve the second (newer) request first
    await act(async () => {
      secondRecovery.resolve(
        new Response(
          JSON.stringify({
            situation: 'transferred_money',
            urgency: 'immediate',
            recommendedActions: [
              {
                priority: 'immediate',
                category: 'financial_recovery',
                source: 'deterministic_recovery_engine',
                action: 'Call 1930 immediately for newer request.',
                rationale: 'Golden hour action.',
              },
            ],
            disclaimer: 'Reporting cannot guarantee recovery.',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      );
      await Promise.resolve();
    });

    await waitFor(() => {
      expect(
        screen.getByText('Call 1930 immediately for newer request.')
      ).toBeInTheDocument();
    });

    // Now resolve the older aborted request late — must not overwrite the newer UI
    await act(async () => {
      firstRecovery.resolve(
        new Response(
          JSON.stringify({
            situation: 'received_only',
            urgency: 'low',
            recommendedActions: [
              {
                priority: 'preventive',
                category: 'verification',
                source: 'deterministic_recovery_engine',
                action: 'Stale action from aborted request.',
                rationale: 'Stale.',
              },
            ],
            disclaimer: 'Reporting cannot guarantee recovery.',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      );
      await Promise.resolve();
    });

    expect(
      screen.getByText('Call 1930 immediately for newer request.')
    ).toBeInTheDocument();
    expect(
      screen.queryByText('Stale action from aborted request.')
    ).not.toBeInTheDocument();
  });

  it('aborts in-flight Gemini verification when Re-check is clicked even if health timestamp repeats', async () => {
    const fixedTimestamp = '2026-12-07T15:00:00.000Z';
    const verifyDeferred = createDeferredResponse();
    let verifySignal: AbortSignal | undefined;

    vi.spyOn(globalThis, 'fetch').mockImplementation((input, init) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.endsWith('/api/health')) {
        return Promise.resolve(buildHealthResponse(fixedTimestamp));
      }
      if (url.endsWith('/api/analyze/verify')) {
        verifySignal = init?.signal ?? undefined;
        return verifyDeferred.promise;
      }
      return Promise.resolve(new Response('Not Found', { status: 404 }));
    });

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('API Online')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /show diagnostics/i }));
    fireEvent.click(
      screen.getByRole('button', { name: /test gemini connection/i })
    );

    expect(screen.getByText(/testing gemini/i)).toBeInTheDocument();
    expect(verifySignal?.aborted).toBe(false);

    // Click Re-check while verification is still pending
    fireEvent.click(screen.getByRole('button', { name: /re-check/i }));
    expect(verifySignal?.aborted).toBe(true);

    await waitFor(() => {
      expect(screen.getByText(/test gemini connection/i)).toBeInTheDocument();
    });

    // Late resolution of aborted verify request must not repopulate verification banner
    await act(async () => {
      verifyDeferred.resolve(
        new Response(
          JSON.stringify({
            configured: true,
            connected: true,
            model: 'gemini-3.5-flash-lite',
            checkedAt: fixedTimestamp,
            latencyMs: 99,
            message: 'Stale verification response.',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      );
      await Promise.resolve();
    });

    expect(
      screen.queryByText('Stale verification response.')
    ).not.toBeInTheDocument();
  });
});
