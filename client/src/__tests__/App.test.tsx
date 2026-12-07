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

  it('validates screenshot size limits, supports drag-and-drop uploads, and renders image analysis reports safely', async () => {
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:drop-preview');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});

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
            uptimeSeconds: 2.0,
            checks: { api: 'up', geminiConfigured: true },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      if (url.endsWith('/api/analyze/multimodal')) {
        return new Response(
          JSON.stringify({
            analysisId: 'report-img-1',
            analyzedAt: new Date().toISOString(),
            model: 'gemini-3.5-flash-lite',
            analysisStatus: 'complete',
            analysisSource: 'gemini_multimodal',
            riskLevel: 'high',
            scamCategory: 'payment_fraud',
            headline: 'Fake UPI reward screenshot detected.',
            summary: 'Screenshot asks the user to scan a QR code to receive money.',
            inputTypes: ['screenshot'],
            verifiedFacts: [
              {
                id: 'fact-img',
                source: 'image_inspector',
                statement: 'Validated image/jpeg screenshot (640x480 px, 12 KB) in memory.',
              },
            ],
            suspiciousIndicators: ['QR payment demand'],
            evidence: [
              {
                id: 'ev-shot-1',
                origin: 'screenshot',
                sourceType: 'ai_model_observation',
                aiExtracted: true,
                title: 'Payment QR code request',
                detail: 'Visible prompt instructs scanning a QR to claim cashback.',
                severity: 'high',
                aiExtractedDisclaimer: 'AI-extracted from screenshot; verify manually.',
              },
            ],
            imageFindings: {
              available: true,
              aiExtracted: true,
              mimeType: 'image/jpeg',
              width: 640,
              height: 480,
              sizeBytes: 12_288,
              metadataStripped: true,
              visibleContentSummary: 'Chat claiming ₹5,000 cashback via QR scan.',
              suspiciousRequests: ['Scan attached QR and enter UPI PIN'],
              visibleUrls: ['https://cashback-claim.example.invalid/qr'],
              paymentDemands: ['UPI collect request for ₹5,000'],
              unreadableOrMissing: ['Sender phone number is cropped'],
            },
            recommendedActions: [
              {
                priority: 'immediate',
                category: 'containment',
                source: 'deterministic_recovery_engine',
                action: 'Do not scan the QR code or enter your UPI PIN.',
                rationale: 'Entering a UPI PIN authorizes outgoing payments.',
              },
            ],
            urgency: 'high',
            uncertaintyNotes: ['Sender phone number is cropped'],
            limitations: ['Screenshot findings are AI-extracted.'],
            userContext: { situation: 'received_only', language: 'en' },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      return new Response('Not Found', { status: 404 });
    });

    render(<App />);

    fireEvent.click(screen.getByRole('tab', { name: /screenshot/i }));
    const fileInput = screen.getByLabelText(/upload screenshot image/i);

    // Reject oversized (>3 MB) PNG upload
    const oversizedFile = new File(
      [new Uint8Array(3 * 1024 * 1024 + 1)],
      'huge.png',
      { type: 'image/png' }
    );
    fireEvent.change(fileInput, { target: { files: [oversizedFile] } });
    expect(
      screen.getByText(/screenshot must be non-empty and 3 mb or smaller/i)
    ).toBeInTheDocument();

    // Reject zero-byte JPEG upload
    const emptyFile = new File([], 'empty.jpg', { type: 'image/jpeg' });
    fireEvent.change(fileInput, { target: { files: [emptyFile] } });
    expect(
      screen.getByText(/screenshot must be non-empty and 3 mb or smaller/i)
    ).toBeInTheDocument();

    // Accept valid JPEG via drag-and-drop
    const dropLabel = screen.getByText(/drag & drop a screenshot here/i).closest('label');
    expect(dropLabel).not.toBeNull();
    const validJpeg = new File(['valid-jpeg-bytes'], 'scam-chat.jpg', {
      type: 'image/jpeg',
    });
    fireEvent.dragOver(dropLabel!);
    expect(screen.getByText(/drop screenshot to attach/i)).toBeInTheDocument();
    fireEvent.drop(dropLabel!, { dataTransfer: { files: [validJpeg] } });

    await waitFor(() => {
      expect(screen.getByText('scam-chat.jpg')).toBeInTheDocument();
    });

    fireEvent.click(
      screen.getByRole('button', { name: /analyze with cyberrakshak ai/i })
    );

    await waitFor(() => {
      expect(
        screen.getByText('Fake UPI reward screenshot detected.')
      ).toBeInTheDocument();
    });

    expect(
      screen.getByText('Chat claiming ₹5,000 cashback via QR scan.')
    ).toBeInTheDocument();
    expect(
      screen.getByText('Scan attached QR and enter UPI PIN')
    ).toBeInTheDocument();
    expect(
      screen.getByText('UPI collect request for ₹5,000')
    ).toBeInTheDocument();
    expect(
      screen.getAllByText('Sender phone number is cropped').length
    ).toBeGreaterThanOrEqual(1);
    expect(
      screen.getByText('AI-extracted from screenshot; verify manually.')
    ).toBeInTheDocument();

    const visibleUrlNode = screen.getByText(
      'https://cashback-claim.example.invalid/qr'
    );
    expect(visibleUrlNode.closest('a')).toBeNull();
  });

  it('renders partial fallback image notice, emergency collapse/error states, and full keyboard navigation', async () => {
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
            uptimeSeconds: 1.0,
            checks: { api: 'up', geminiConfigured: false },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      if (url.endsWith('/api/analyze/recovery')) {
        return new Response(
          JSON.stringify({
            error: {
              code: 'RATE_LIMITED',
              message: 'Too many requests. Please wait before retrying.',
              statusCode: 429,
            },
          }),
          { status: 429, headers: { 'Content-Type': 'application/json' } }
        );
      }
      if (url.endsWith('/api/analyze/multimodal')) {
        return new Response(
          JSON.stringify({
            analysisId: 'report-img-fallback',
            analyzedAt: new Date().toISOString(),
            model: 'local-rules-only',
            analysisStatus: 'partial',
            analysisSource: 'local_rules_fallback',
            riskLevel: 'high',
            scamCategory: 'phishing',
            headline: 'Offline rules detected high-risk indicators.',
            summary: 'Gemini unavailable; local checks applied to text.',
            inputTypes: ['text', 'screenshot'],
            verifiedFacts: [],
            suspiciousIndicators: ['Urgency pressure'],
            evidence: [
              {
                id: 'ev-local-1',
                origin: 'local_rule',
                sourceType: 'deterministic_rule',
                aiExtracted: false,
                title: 'Urgency pressure',
                detail: 'Detected deadline language.',
                severity: 'high',
              },
            ],
            imageFindings: {
              available: false,
              aiExtracted: true,
              mimeType: 'image/png',
              width: 100,
              height: 100,
              sizeBytes: 2048,
              metadataStripped: true,
              suspiciousRequests: [],
              visibleUrls: [],
              paymentDemands: [],
              unreadableOrMissing: ['AI vision unavailable'],
              notes: 'Uploaded screenshot passed security validation, but AI visual extraction did not run.',
            },
            recommendedActions: [
              {
                priority: 'urgent',
                category: 'containment',
                source: 'deterministic_recovery_engine',
                action: 'Do not reply or share OTPs.',
                rationale: 'Protects account access.',
              },
            ],
            urgency: 'high',
            uncertaintyNotes: [],
            limitations: ['Partial analysis fallback active.'],
            userContext: { situation: 'received_only', language: 'en' },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      return new Response('Not Found', { status: 404 });
    });

    render(<App />);

    // Full tablist keyboard wrap-around (ArrowLeft from first -> last, Home -> first)
    const combinedTab = screen.getByRole('tab', { name: /combined \(all\)/i });
    combinedTab.focus();
    fireEvent.keyDown(combinedTab, { key: 'ArrowLeft' });
    const urlTab = screen.getByRole('tab', { name: /url \/ link/i });
    expect(urlTab).toHaveAttribute('aria-selected', 'true');
    expect(document.activeElement).toBe(urlTab);

    fireEvent.keyDown(urlTab, { key: 'Home' });
    expect(combinedTab).toHaveAttribute('aria-selected', 'true');
    expect(document.activeElement).toBe(combinedTab);

    // Submit text to inspect partial imageFindings.available === false rendering
    fireEvent.click(
      screen.getByRole('button', { name: /load sample phishing sms/i })
    );
    fireEvent.click(
      screen.getByRole('button', { name: /analyze with cyberrakshak ai/i })
    );
    await waitFor(() => {
      expect(
        screen.getByText(/uploaded screenshot passed security validation/i)
      ).toBeInTheDocument();
    });

    // Emergency recovery keyboard navigation (ArrowDown / ArrowLeft / Home) + API error fallback tip + collapse toggle
    const receivedRadio = screen.getByRole('radio', {
      name: /only received suspicious content/i,
    });
    receivedRadio.focus();
    fireEvent.keyDown(receivedRadio, { key: 'ArrowDown' });
    const clickedRadio = screen.getByRole('radio', {
      name: /clicked a suspicious link/i,
    });
    expect(clickedRadio).toHaveAttribute('aria-checked', 'true');
    expect(document.activeElement).toBe(clickedRadio);

    await waitFor(() => {
      expect(
        screen.getByText(/too many requests\. please wait before retrying\./i)
      ).toBeInTheDocument();
    });
    expect(screen.getByText(/1930/i)).toBeInTheDocument();

    fireEvent.keyDown(clickedRadio, { key: 'ArrowLeft' });
    expect(receivedRadio).toHaveAttribute('aria-checked', 'true');

    const collapseBtn = screen.getByRole('button', { name: /collapse/i });
    expect(collapseBtn).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(collapseBtn);
    expect(
      screen.getByRole('button', { name: /expand/i })
    ).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('radiogroup')).not.toBeInTheDocument();
  });

  it('associates screenshot hints via aria-describedby, keeps combined fields optional, and marks diagnostic errors as alerts', async () => {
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
      if (url.endsWith('/api/analyze/verify')) {
        return new Response('Upstream error', { status: 502 });
      }
      return new Response('Not Found', { status: 404 });
    });

    render(<App />);

    // Header language select retains accessible name via <label htmlFor> without redundant aria-label
    const headerSelect = screen.getByLabelText(
      /interface and explanation language/i
    );
    expect(headerSelect).not.toHaveAttribute('aria-label');

    // Screenshot input links format & size hints via aria-describedby
    const fileInput = screen.getByLabelText(/upload screenshot image/i);
    const describedByIds = (
      fileInput.getAttribute('aria-describedby') ?? ''
    ).split(/\s+/);
    expect(describedByIds.length).toBeGreaterThanOrEqual(2);
    const describedText = describedByIds
      .map((id) => document.getElementById(id)?.textContent ?? '')
      .join(' ');
    expect(describedText).toContain('PNG');
    expect(describedText).toContain('Max 3 MB');
    expect(describedText).toMatch(/supports whatsapp, sms/i);

    // Empty combined submission gives accessible validation feedback without marking optional fields required
    const textArea = screen.getByLabelText(/suspicious sms, whatsapp/i);
    const urlField = screen.getByLabelText(/suspicious url/i);
    expect(textArea).not.toBeRequired();
    expect(urlField).not.toBeRequired();
    expect(fileInput).not.toBeRequired();

    fireEvent.click(
      screen.getByRole('button', { name: /analyze with cyberrakshak ai/i })
    );

    const alertEl = screen.getByRole('alert');
    expect(alertEl).toHaveTextContent(/provide at least one input/i);
    expect(document.activeElement).toBe(alertEl);
    expect(textArea).toHaveAttribute('aria-invalid', 'false');
    expect(urlField).toHaveAttribute('aria-invalid', 'false');
    expect(fileInput).toHaveAttribute('aria-invalid', 'false');
    expect(textArea.closest('form')).toHaveAttribute(
      'aria-describedby',
      alertEl.id
    );

    // Diagnostic verify error exposes role="alert"
    await waitFor(() => {
      expect(screen.getByText('API Online')).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /show diagnostics/i }));
    fireEvent.click(
      screen.getByRole('button', { name: /test gemini connection/i })
    );
    await waitFor(() => {
      const diagAlerts = screen.getAllByRole('alert');
      expect(
        diagAlerts.some((node) =>
          /gemini verification failed \(http 502\)/i.test(
            node.textContent ?? ''
          )
        )
      ).toBe(true);
    });
  });
});
