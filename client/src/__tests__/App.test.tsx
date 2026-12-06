import {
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

function mockHealthAndVerify(geminiConfigured = true) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
    const url = typeof input === 'string' ? input : input.toString();

    if (url.endsWith('/api/health')) {
      return new Response(
        JSON.stringify({
          status: 'ok',
          service: 'cyberrakshak-api',
          version: '0.1.0',
          environment: 'test',
          timestamp: new Date().toISOString(),
          uptimeSeconds: 4.2,
          checks: {
            api: 'up',
            geminiConfigured,
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (url.endsWith('/api/analyze/verify')) {
      return new Response(
        JSON.stringify({
          configured: true,
          connected: true,
          model: 'gemini-3.5-flash-lite',
          checkedAt: new Date().toISOString(),
          latencyMs: 145,
          message: 'Connected to Gemini (gemini-3.5-flash-lite).',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (url.endsWith('/api/analyze/recovery')) {
      return new Response(
        JSON.stringify({
          situation: 'transferred_money',
          urgency: 'immediate',
          recommendedActions: [
            {
              priority: 'immediate',
              category: 'financial_recovery',
              source: 'deterministic_recovery_engine',
              action:
                'Call India National Cyber Crime Helpline 1930 immediately and report on cybercrime.gov.in.',
              rationale:
                'Early reporting improves bank hold coordination, though recovery depends on receiving-bank state and cannot be guaranteed.',
              officialResources: [
                {
                  label: 'National Cyber Crime Reporting Portal (India)',
                  url: 'https://cybercrime.gov.in/',
                  region: 'India (MHA / I4C)',
                  helpline: '1930',
                  note: 'File immediately with transaction reference and timestamps.',
                },
              ],
            },
          ],
          disclaimer:
            'Following emergency reporting steps improves institutional escalation speed but cannot guarantee fund recovery or prevention of all fraud.',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (url.endsWith('/api/analyze/multimodal')) {
      return new Response(
        JSON.stringify({
          analysisId: 'report-1',
          analyzedAt: new Date().toISOString(),
          model: 'gemini-3.5-flash-lite',
          analysisStatus: 'complete',
          analysisSource: 'gemini_and_local_rules',
          riskLevel: 'critical',
          scamCategory: 'phishing',
          headline: 'High-risk bank KYC phishing attempt detected.',
          summary:
            'Combines artificial urgency with a lookalike verification URL.',
          inputTypes: ['text', 'url'],
          verifiedFacts: [
            {
              id: 'fact-inputs',
              source: 'user_context',
              statement: 'Submitted inputs: text, url.',
            },
            {
              id: 'fact-url-domain',
              source: 'url_parser',
              statement:
                'Parsed URL host "paypa1-account-verification.example.com" (https:) with Public Suffix registrable domain "example.com".',
            },
          ],
          suspiciousIndicators: ['Urgency pressure', 'Lookalike domain'],
          evidence: [
            {
              id: 'ev-1',
              origin: 'local_rule',
              sourceType: 'deterministic_rule',
              aiExtracted: false,
              title: 'Urgency or account-suspension pressure',
              detail: 'Threatens debit card blocking within 2 hours.',
              severity: 'high',
            },
            {
              id: 'ev-2',
              origin: 'url',
              sourceType: 'deterministic_rule',
              aiExtracted: false,
              title: 'Potential lookalike or impersonated domain',
              detail: 'Domain mimics PayPal without matching paypal.com.',
              severity: 'high',
            },
          ],
          urlFindings: {
            rawUrl: 'https://paypa1-account-verification.example.com/auth/confirm',
            validSyntax: true,
            scheme: 'https:',
            hostname: 'paypa1-account-verification.example.com',
            registrableDomain: 'example.com',
            publicSuffix: 'com',
            subdomain: 'paypa1-account-verification',
            isHttps: true,
            indicators: [],
            limitations: ['Offline URL structure analysis only.'],
          },
          recommendedActions: [
            {
              priority: 'immediate',
              category: 'financial_recovery',
              source: 'deterministic_recovery_engine',
              action:
                'Call India National Cyber Crime Helpline 1930 and contact your bank via the official app immediately.',
              rationale: 'Time-critical for transferred money.',
              officialResources: [
                {
                  label: 'National Cyber Crime Reporting Portal (India)',
                  url: 'https://cybercrime.gov.in/',
                  region: 'India (MHA / I4C)',
                  helpline: '1930',
                  note: 'Call 1930 immediately during the Golden Hour.',
                },
              ],
            },
          ],
          urgency: 'immediate',
          uncertaintyNotes: [],
          limitations: [
            'Risk categories reflect qualitative AI and deterministic evidence triage — not a scientifically calibrated probability of fraud.',
          ],
          userContext: {
            situation: 'transferred_money',
            language: 'en',
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response('Not Found', { status: 404 });
  });
}

describe('App (Phase 3 Multimodal Workbench)', () => {
  it('renders multimodal modes, redaction notice, submits combined analysis, and renders non-clickable URLs', async () => {
    const fetchMock = mockHealthAndVerify(true);

    render(<App />);

    expect(screen.getByText('CyberRakshak AI')).toBeInTheDocument();
    expect(screen.getByText('Detect. Understand. Protect.')).toBeInTheDocument();
    expect(
      screen.getByText(/redact passwords, otps, card\/bank numbers/i)
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('API Online')).toBeInTheDocument();
    });

    // Combined mode is active with Text + URL + Screenshot inputs
    fireEvent.click(
      screen.getByRole('button', { name: /load sample phishing sms/i })
    );
    fireEvent.click(
      screen.getByRole('button', { name: /load sample lookalike url/i })
    );
    fireEvent.change(screen.getByLabelText(/your current situation/i), {
      target: { value: 'transferred_money' },
    });

    fireEvent.click(
      screen.getByRole('button', { name: /analyze with cyberrakshak ai/i })
    );

    await waitFor(() => {
      expect(
        screen.getByText('High-risk bank KYC phishing attempt detected.')
      ).toBeInTheDocument();
    });

    expect(screen.getByText('Complete Analysis')).toBeInTheDocument();
    expect(screen.getAllByText('Critical Risk Category').length).toBeGreaterThanOrEqual(1);
    expect(
      screen.getByText(/Verified Facts — Objective Observations/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Immediate Financial Recovery Priority/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/Helpline: 1930/i)).toBeInTheDocument();
    expect(screen.getByText('Deterministic Guidance')).toBeInTheDocument();
    expect(
      screen.getByText(/not a calibrated probability of fraud/i)
    ).toBeInTheDocument();

    // Ensure the suspicious URL is rendered as static text, never a clickable anchor
    const suspiciousUrlNode = screen.getByText(
      'https://paypa1-account-verification.example.com/auth/confirm'
    );
    expect(suspiciousUrlNode.closest('a')).toBeNull();

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/analyze/multimodal',
      expect.objectContaining({ method: 'POST' })
    );

    // Clear/Reset clears report and inputs
    fireEvent.click(screen.getByRole('button', { name: /clear \/ reset/i }));
    expect(
      screen.queryByText('High-risk bank KYC phishing attempt detected.')
    ).not.toBeInTheDocument();
  });

  it('creates and revokes object URLs when uploading and removing a screenshot', async () => {
    mockHealthAndVerify(true);
    const createSpy = vi
      .spyOn(URL, 'createObjectURL')
      .mockReturnValue('blob:test-preview');
    const revokeSpy = vi.spyOn(URL, 'revokeObjectURL');

    render(<App />);

    const fileInput = screen.getByLabelText(/upload screenshot image/i);
    const pngFile = new File(['fake-png'], 'scam.png', { type: 'image/png' });
    fireEvent.change(fileInput, {
      target: { files: [pngFile] },
    });

    await waitFor(() => {
      expect(screen.getByAltText(/uploaded screenshot preview/i)).toBeInTheDocument();
    });
    expect(createSpy).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /remove image/i }));
    expect(revokeSpy).toHaveBeenCalledWith('blob:test-preview');
  });

  it('clears stale Gemini connection status when backend subsequently becomes unreachable', async () => {
    let backendOnline = true;

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (!backendOnline) {
        throw new TypeError('Failed to fetch');
      }

      if (url.endsWith('/api/health')) {
        return new Response(
          JSON.stringify({
            status: 'ok',
            service: 'cyberrakshak-api',
            version: '0.1.0',
            environment: 'test',
            timestamp: new Date().toISOString(),
            uptimeSeconds: 5.0,
            checks: { api: 'up', geminiConfigured: true },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }

      if (url.endsWith('/api/analyze/verify')) {
        return new Response(
          JSON.stringify({
            configured: true,
            connected: true,
            model: 'gemini-3.5-flash-lite',
            checkedAt: new Date().toISOString(),
            latencyMs: 110,
            message: 'Connected to Gemini (gemini-3.5-flash-lite).',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }

      return new Response('Not Found', { status: 404 });
    });

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('API Online')).toBeInTheDocument();
    });

    // Diagnostics telemetry is collapsed by default
    expect(
      screen.queryByRole('button', { name: /test gemini connection/i })
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /show diagnostics/i }));

    fireEvent.click(
      screen.getByRole('button', { name: /test gemini connection/i })
    );

    await waitFor(() => {
      expect(
        screen.getByText('Connected to Gemini (gemini-3.5-flash-lite).')
      ).toBeInTheDocument();
    });

    backendOnline = false;
    fireEvent.click(screen.getByRole('button', { name: /re-check/i }));

    await waitFor(() => {
      expect(screen.getByText('API Unreachable')).toBeInTheDocument();
    });

    expect(
      screen.queryByText('Connected to Gemini (gemini-3.5-flash-lite).')
    ).not.toBeInTheDocument();
  });

  it('displays an honest unreachable state when the backend is offline', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(
      new Error('Connection refused')
    );

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('API Unreachable')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /show diagnostics/i }));

    expect(
      screen.getByText(/backend api is currently unreachable/i)
    ).toBeInTheDocument();
  });

  it('provides standalone emergency recovery guidance without submitting scanner inputs', async () => {
    const fetchMock = mockHealthAndVerify(true);
    render(<App />);

    const moneySituationButton = screen.getByRole('radio', {
      name: /already transferred money/i,
    });
    fireEvent.click(moneySituationButton);

    await waitFor(() => {
      expect(screen.getByText('Prioritized Action Plan')).toBeInTheDocument();
    });

    expect(screen.getByText(/Helpline: 1930/i)).toBeInTheDocument();
    expect(screen.getByText(/cannot guarantee fund recovery/i)).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/analyze/recovery',
      expect.objectContaining({ method: 'POST' })
    );
  });

  it('supports keyboard tablist navigation and clearly states Low Observed Risk is not a guarantee', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.endsWith('/api/health')) {
        return new Response(
          JSON.stringify({
            status: 'ok',
            service: 'cyberrakshak-api',
            version: '0.1.0',
            environment: 'test',
            timestamp: new Date().toISOString(),
            uptimeSeconds: 3.1,
            checks: { api: 'up', geminiConfigured: true },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      if (url.endsWith('/api/analyze/multimodal')) {
        return new Response(
          JSON.stringify({
            analysisId: 'report-low',
            analyzedAt: new Date().toISOString(),
            model: 'gemini-3.5-flash-lite',
            analysisStatus: 'complete',
            analysisSource: 'gemini_and_local_rules',
            riskLevel: 'low',
            scamCategory: 'benign_or_unclear',
            headline: 'Reserved example domain inspected with no scam cues found.',
            summary: 'No phishing indicators observed in static inspection.',
            inputTypes: ['url'],
            verifiedFacts: [
              {
                id: 'fact-rfc',
                source: 'url_parser',
                statement: 'Domain belongs to RFC 2606 reserved example domain.',
              },
            ],
            suspiciousIndicators: [],
            evidence: [
              {
                id: 'ev-rfc-info',
                origin: 'url',
                sourceType: 'deterministic_rule',
                aiExtracted: false,
                title: 'Reserved documentation domain (example.com)',
                detail: 'URL uses an RFC 2606 reserved example hostname.',
                severity: 'info',
              },
            ],
            recommendedActions: [
              {
                priority: 'preventive',
                category: 'verification',
                source: 'deterministic_recovery_engine',
                action: 'Verify unexpected requests through official channels.',
                rationale: 'Even benign-looking messages should be checked independently.',
              },
            ],
            urgency: 'low',
            uncertaintyNotes: [],
            limitations: [
              'Low observed risk does not guarantee safety or authenticity.',
            ],
            userContext: { situation: 'received_only', language: 'en' },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      return new Response('Not Found', { status: 404 });
    });

    render(<App />);

    const combinedTab = screen.getByRole('tab', { name: /combined \(all\)/i });
    combinedTab.focus();
    fireEvent.keyDown(combinedTab, { key: 'ArrowRight' });

    const textTab = screen.getByRole('tab', { name: /message \/ sms/i });
    expect(textTab).toHaveAttribute('aria-selected', 'true');

    fireEvent.keyDown(textTab, { key: 'End' });
    const urlTab = screen.getByRole('tab', { name: /url \/ link/i });
    expect(urlTab).toHaveAttribute('aria-selected', 'true');

    fireEvent.click(
      screen.getByRole('button', { name: /load safe example url/i })
    );
    fireEvent.click(
      screen.getByRole('button', { name: /analyze with cyberrakshak ai/i })
    );

    await waitFor(() => {
      expect(screen.getAllByText('Low Observed Risk').length).toBeGreaterThanOrEqual(
        1
      );
    });
    expect(
      screen.getAllByText(/Low observed risk does not guarantee safety/i).length
    ).toBeGreaterThanOrEqual(1);
  });

  it('switches UI, html lang, and emergency recovery guidance cleanly between English, Hindi, and Bengali', async () => {
    const fetchMock = mockHealthAndVerify(true);
    render(<App />);

    expect(document.documentElement.lang).toBe('en');

    const headerLangSelect = screen.getByLabelText(
      /interface and explanation language/i
    );

    // Switch to Hindi
    fireEvent.change(headerLangSelect, { target: { value: 'hi' } });
    expect(document.documentElement.lang).toBe('hi');
    expect(screen.getByText('मल्टीमोडल थ्रेट स्कैनर')).toBeInTheDocument();
    expect(
      screen.getByText('आपातकालीन रिकवरी सहायक (बिना स्कैन के)')
    ).toBeInTheDocument();

    // Select a recovery situation via keyboard ArrowEnd -> transferred_money
    const firstRadio = screen.getByRole('radio', {
      name: /केवल संदिग्ध संदेश या लिंक मिला है/i,
    });
    firstRadio.focus();
    fireEvent.keyDown(firstRadio, { key: 'End' });

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        '/api/analyze/recovery',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({
            situation: 'transferred_money',
            language: 'hi',
          }),
        })
      );
    });

    // Switch to Bengali while recovery situation is selected -> auto-refreshes in Bengali
    fireEvent.change(
      screen.getByLabelText(/इंटरफ़ेस और विश्लेषण भाषा/i),
      { target: { value: 'bn' } }
    );
    expect(document.documentElement.lang).toBe('bn');
    expect(screen.getByText('মাল্টিমোডাল থ্রেট স্ক্যানার')).toBeInTheDocument();

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        '/api/analyze/recovery',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({
            situation: 'transferred_money',
            language: 'bn',
          }),
        })
      );
    });
  });

  it('validates all four scanner modes and handles invalid file uploads and API failures cleanly', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.endsWith('/api/health')) {
        return new Response(
          JSON.stringify({
            status: 'ok',
            service: 'cyberrakshak-api',
            version: '0.1.0',
            environment: 'test',
            timestamp: new Date().toISOString(),
            uptimeSeconds: 1.5,
            checks: { api: 'up', geminiConfigured: true },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      if (url.endsWith('/api/analyze/multimodal')) {
        return new Response(
          JSON.stringify({
            error: {
              code: 'GEMINI_UPSTREAM_ERROR',
              message: 'Gemini upstream temporarily unavailable.',
              statusCode: 502,
            },
          }),
          { status: 502, headers: { 'Content-Type': 'application/json' } }
        );
      }
      return new Response('Not Found', { status: 404 });
    });

    render(<App />);

    // 1. Empty combined submit shows validation alert
    fireEvent.click(
      screen.getByRole('button', { name: /analyze with cyberrakshak ai/i })
    );
    expect(
      screen.getByText(/provide at least one input/i)
    ).toBeInTheDocument();

    // 2. Text tab empty validation
    fireEvent.click(screen.getByRole('tab', { name: /message \/ sms/i }));
    fireEvent.click(
      screen.getByRole('button', { name: /analyze with cyberrakshak ai/i })
    );
    expect(
      screen.getByText(/paste the suspicious message text/i)
    ).toBeInTheDocument();

    // 3. Screenshot tab rejects SVG upload cleanly
    fireEvent.click(screen.getByRole('tab', { name: /screenshot/i }));
    const fileInput = screen.getByLabelText(/upload screenshot image/i);
    const svgFile = new File(['<svg></svg>'], 'bad.svg', {
      type: 'image/svg+xml',
    });
    fireEvent.change(fileInput, { target: { files: [svgFile] } });
    await waitFor(() => {
      expect(screen.getByText(/unsupported file type/i)).toBeInTheDocument();
    });

    // 4. URL tab empty validation + API error display
    fireEvent.click(screen.getByRole('tab', { name: /url \/ link/i }));
    fireEvent.click(
      screen.getByRole('button', { name: /analyze with cyberrakshak ai/i })
    );
    expect(
      screen.getByText(/enter a suspicious url to inspect/i)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /load sample lookalike url/i }));
    fireEvent.click(
      screen.getByRole('button', { name: /analyze with cyberrakshak ai/i })
    );

    await waitFor(() => {
      expect(
        screen.getByText(/gemini upstream temporarily unavailable/i)
      ).toBeInTheDocument();
    });
  });
});
