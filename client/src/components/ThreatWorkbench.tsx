import {
  AlertTriangle,
  Image as ImageIcon,
  Layers,
  Link2,
  Loader2,
  MessageSquareWarning,
  RotateCcw,
  Shield,
  ShieldAlert,
  Trash2,
  Upload,
  type LucideIcon,
} from 'lucide-react';
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from 'react';
import {
  SUPPORTED_LANGUAGES,
  THREAT_CHANNELS,
  USER_EXPOSURE_SITUATIONS,
  type AllowedScreenshotMimeType,
  type AnalysisMode,
  type MultimodalAnalysisRequest,
  type SupportedLanguage,
  type UnifiedThreatReport,
  type UserExposureSituation,
} from '@cyberrakshak/shared';
import { submitMultimodalAnalysis } from '../services/api';
import { UnifiedThreatReportCard } from './UnifiedThreatReportCard';

const CHANNEL_ICONS: Record<AnalysisMode, LucideIcon> = {
  combined: Layers,
  text: MessageSquareWarning,
  screenshot: ImageIcon,
  url: Link2,
};

const ALLOWED_IMAGE_TYPES: readonly AllowedScreenshotMimeType[] = [
  'image/png',
  'image/jpeg',
  'image/webp',
];

const MAX_FILE_BYTES = 4 * 1024 * 1024; // 4 MB conservative default

const SAMPLE_PHISHING_SMS =
  'URGENT: Your bank KYC is suspended today. Verify your account immediately at http://secure-kyc-update-alert.example/login or your debit card will be blocked within 2 hours.';

const SAMPLE_SUSPICIOUS_URL =
  'https://paypa1-account-verification.example.com/auth/confirm?session=urgent';

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIndex = result.indexOf(',');
      if (!result || commaIndex === -1) {
        reject(new Error('Could not read the selected image file.'));
        return;
      }
      resolve(result.slice(commaIndex + 1));
    };
    reader.onerror = () => {
      reject(new Error('Failed to read the selected screenshot.'));
    };
    reader.readAsDataURL(file);
  });
}

interface SelectedScreenshotState {
  name: string;
  mimeType: AllowedScreenshotMimeType;
  base64: string;
  objectUrl: string;
  sizeKb: number;
}

export function ThreatWorkbench() {
  const [activeMode, setActiveMode] = useState<AnalysisMode>('combined');
  const [messageText, setMessageText] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [situation, setSituation] =
    useState<UserExposureSituation>('received_only');
  const [language, setLanguage] = useState<SupportedLanguage>('en');
  const [contextNotes, setContextNotes] = useState('');
  const [screenshotFile, setScreenshotFile] =
    useState<SelectedScreenshotState | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [report, setReport] = useState<UnifiedThreatReport | null>(null);

  const fileInputId = useId();
  const messageInputId = useId();
  const urlInputId = useId();
  const situationSelectId = useId();
  const situationHelpId = useId();
  const languageSelectId = useId();
  const notesInputId = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const activeObjectUrlRef = useRef<string | null>(null);

  // Revoke any active object URL cleanly on unmount
  useEffect(() => {
    return () => {
      if (activeObjectUrlRef.current) {
        URL.revokeObjectURL(activeObjectUrlRef.current);
        activeObjectUrlRef.current = null;
      }
    };
  }, []);

  function clearScreenshot(): void {
    if (activeObjectUrlRef.current) {
      URL.revokeObjectURL(activeObjectUrlRef.current);
      activeObjectUrlRef.current = null;
    }
    setScreenshotFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  function handleModeSelect(mode: AnalysisMode): void {
    setActiveMode(mode);
    setErrorMessage(null);
  }

  function handleClearAll(): void {
    setMessageText('');
    setUrlInput('');
    setContextNotes('');
    setSituation('received_only');
    setLanguage('en');
    setErrorMessage(null);
    setReport(null);
    clearScreenshot();
  }

  async function processSelectedFile(file: File): Promise<void> {
    setErrorMessage(null);

    if (!ALLOWED_IMAGE_TYPES.includes(file.type as AllowedScreenshotMimeType)) {
      setErrorMessage(
        'Unsupported file type. Please upload a PNG, JPEG, or WebP screenshot.'
      );
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return;
    }

    if (file.size === 0 || file.size > MAX_FILE_BYTES) {
      setErrorMessage(
        'Screenshot must be non-empty and 4 MB or smaller.'
      );
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return;
    }

    try {
      const base64 = await readFileAsBase64(file);
      const nextObjectUrl = URL.createObjectURL(file);
      if (activeObjectUrlRef.current) {
        URL.revokeObjectURL(activeObjectUrlRef.current);
      }
      activeObjectUrlRef.current = nextObjectUrl;

      setScreenshotFile({
        name: file.name,
        mimeType: file.type as AllowedScreenshotMimeType,
        base64,
        objectUrl: nextObjectUrl,
        sizeKb: Math.max(1, Math.round(file.size / 1024)),
      });
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to read screenshot file.'
      );
    }
  }

  async function handleFileChange(
    event: ChangeEvent<HTMLInputElement>
  ): Promise<void> {
    const file = event.target.files?.[0];
    if (file) {
      await processSelectedFile(file);
    }
  }

  function handleDragOver(event: DragEvent<HTMLLabelElement>): void {
    event.preventDefault();
    setIsDragging(true);
  }

  function handleDragLeave(event: DragEvent<HTMLLabelElement>): void {
    event.preventDefault();
    setIsDragging(false);
  }

  async function handleDrop(event: DragEvent<HTMLLabelElement>): Promise<void> {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) {
      await processSelectedFile(file);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setErrorMessage(null);

    const includeText = activeMode === 'combined' || activeMode === 'text';
    const includeScreenshot =
      activeMode === 'combined' || activeMode === 'screenshot';
    const includeUrl = activeMode === 'combined' || activeMode === 'url';

    const trimmedText = includeText ? messageText.trim() : '';
    const trimmedUrl = includeUrl ? urlInput.trim() : '';
    const activeScreenshot = includeScreenshot ? screenshotFile : null;

    if (activeMode === 'text' && !trimmedText) {
      setErrorMessage('Please paste the suspicious message text to analyze.');
      return;
    }
    if (activeMode === 'url' && !trimmedUrl) {
      setErrorMessage('Please enter a suspicious URL to inspect.');
      return;
    }
    if (activeMode === 'screenshot' && !activeScreenshot) {
      setErrorMessage('Please upload a PNG, JPEG, or WebP screenshot.');
      return;
    }
    if (!trimmedText && !trimmedUrl && !activeScreenshot) {
      setErrorMessage(
        'Provide at least one input (suspicious text, screenshot, or URL) to analyze.'
      );
      return;
    }

    const trimmedNotes = contextNotes.trim();
    const payload: MultimodalAnalysisRequest = {
      mode: activeMode,
      ...(trimmedText ? { text: trimmedText } : {}),
      ...(trimmedUrl ? { url: trimmedUrl } : {}),
      ...(activeScreenshot
        ? {
            screenshot: {
              mimeType: activeScreenshot.mimeType,
              imageBase64: activeScreenshot.base64,
              fileName: activeScreenshot.name,
            },
          }
        : {}),
      userContext: {
        situation,
        language,
        ...(trimmedNotes ? { notes: trimmedNotes } : {}),
      },
    };

    setSubmitting(true);
    try {
      const analysis = await submitMultimodalAnalysis(payload);
      setReport(analysis);
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Unable to complete multimodal threat analysis.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  const activeDescriptor =
    THREAT_CHANNELS.find((channel) => channel.id === activeMode) ??
    THREAT_CHANNELS[0]!;

  const activeSituation =
    USER_EXPOSURE_SITUATIONS.find((item) => item.id === situation) ??
    USER_EXPOSURE_SITUATIONS[0]!;

  const showTextField = activeMode === 'combined' || activeMode === 'text';
  const showScreenshotField =
    activeMode === 'combined' || activeMode === 'screenshot';
  const showUrlField = activeMode === 'combined' || activeMode === 'url';

  return (
    <section aria-labelledby="workbench-heading" className="space-y-6">
      <div className="rounded-2xl border border-cyan-500/20 bg-navy-900/85 p-6 shadow-xl shadow-black/35">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              id="workbench-heading"
              className="text-lg font-semibold text-slate-100"
            >
              Multimodal Threat Scanner
            </h2>
            <p className="text-sm text-slate-400">
              {activeDescriptor.summary}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClearAll}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-navy-950/80 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-cyan-400/40 hover:text-slate-100"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear / Reset</span>
          </button>
        </div>

        {/* Privacy & Redaction Notice */}
        <div
          role="note"
          className="mt-4 flex items-start gap-2.5 rounded-xl border border-cyan-500/20 bg-cyan-950/25 px-4 py-3 text-xs text-slate-300"
        >
          <ShieldAlert
            className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300"
            aria-hidden="true"
          />
          <p className="leading-relaxed">
            <strong className="text-cyan-200">Privacy &amp; Redaction:</strong>{' '}
            Submitted text, URLs, and screenshots are analyzed server-side via
            Google Gemini (plus offline local rules). Images are processed in
            memory with metadata stripped and never stored. Please{' '}
            <strong className="text-slate-100">
              redact passwords, OTPs, card/bank numbers, and personal IDs
            </strong>{' '}
            before uploading.
          </p>
        </div>

        {/* Mode Tabs */}
        <div
          role="tablist"
          aria-label="Threat analysis modes"
          className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4"
        >
          {THREAT_CHANNELS.map((channel) => {
            const Icon = CHANNEL_ICONS[channel.id];
            const selected = activeMode === channel.id;
            return (
              <button
                key={channel.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => handleModeSelect(channel.id)}
                className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition sm:text-sm ${
                  selected
                    ? 'border-cyan-400/60 bg-cyan-500/15 text-cyan-100 shadow-[0_0_20px_rgba(34,211,238,0.12)]'
                    : 'border-slate-800 bg-navy-950/70 text-slate-300 hover:border-cyan-500/30 hover:text-slate-100'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    selected ? 'text-cyan-300' : 'text-slate-400'
                  }`}
                  aria-hidden="true"
                />
                <span>{channel.shortLabel}</span>
              </button>
            );
          })}
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-5">
          {showTextField && (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor={messageInputId}
                  className="text-xs font-medium text-slate-300"
                >
                  Suspicious SMS, WhatsApp, or Email Message
                  {activeMode === 'combined' && ' (Optional in Combined)'}
                </label>
                <button
                  type="button"
                  onClick={() => setMessageText(SAMPLE_PHISHING_SMS)}
                  className="text-xs font-medium text-cyan-300 hover:text-cyan-200"
                >
                  Load sample phishing SMS
                </button>
              </div>
              <textarea
                id={messageInputId}
                rows={4}
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                placeholder="Paste the suspicious message here. Do not click any links inside it."
                className="w-full rounded-xl border border-slate-700/90 bg-navy-950/90 p-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>
          )}

          {showUrlField && (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor={urlInputId}
                  className="text-xs font-medium text-slate-300"
                >
                  Suspicious URL (Evaluated offline without opening or fetching)
                  {activeMode === 'combined' && ' (Optional in Combined)'}
                </label>
                <button
                  type="button"
                  onClick={() => setUrlInput(SAMPLE_SUSPICIOUS_URL)}
                  className="text-xs font-medium text-cyan-300 hover:text-cyan-200"
                >
                  Load sample lookalike URL
                </button>
              </div>
              <input
                id={urlInputId}
                type="text"
                inputMode="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://example.com/suspicious-path"
                className="w-full rounded-xl border border-slate-700/90 bg-navy-950/90 px-3.5 py-2.5 font-mono text-sm text-slate-100 placeholder:font-sans placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>
          )}

          {showScreenshotField && (
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-300">
                  Screenshot Upload
                  {activeMode === 'combined' && ' (Optional in Combined)'}
                </span>
                <span className="text-[11px] text-slate-400">
                  PNG, JPEG, or WebP • Max 4 MB • Single image
                </span>
              </div>

              {!screenshotFile ? (
                <label
                  htmlFor={fileInputId}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={(e) => void handleDrop(e)}
                  className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-7 text-center transition ${
                    isDragging
                      ? 'border-cyan-300 bg-cyan-500/10'
                      : 'border-cyan-500/35 bg-navy-950/70 hover:border-cyan-400/60 hover:bg-navy-950'
                  }`}
                >
                  <Upload
                    className="h-6 w-6 text-cyan-300"
                    aria-hidden="true"
                  />
                  <span className="text-sm font-medium text-slate-200">
                    Drag &amp; drop a screenshot here, or click to select
                  </span>
                  <span className="text-xs text-slate-400">
                    Supports WhatsApp, SMS, email, fake job, and payment-request
                    screenshots
                  </span>
                  <input
                    ref={fileInputRef}
                    id={fileInputId}
                    type="file"
                    aria-label="Upload screenshot image"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => void handleFileChange(e)}
                    className="sr-only"
                  />
                </label>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-700/90 bg-navy-950/85 p-3.5">
                  <div className="flex items-center gap-3">
                    <img
                      src={screenshotFile.objectUrl}
                      alt="Uploaded screenshot preview"
                      className="h-16 w-16 rounded-lg border border-slate-700 object-cover"
                    />
                    <div>
                      <p className="text-sm font-medium text-slate-100">
                        {screenshotFile.name}
                      </p>
                      <p className="text-xs text-slate-400">
                        {screenshotFile.mimeType} • {screenshotFile.sizeKb} KB
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={clearScreenshot}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-rose-400/40 hover:text-rose-200"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Remove image</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Context Selectors: User Situation + Language */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor={situationSelectId}
                className="text-xs font-medium text-slate-300"
              >
                Your Current Situation (Recovery Context)
              </label>
              <select
                id={situationSelectId}
                aria-describedby={situationHelpId}
                value={situation}
                onChange={(e) =>
                  setSituation(e.target.value as UserExposureSituation)
                }
                className="w-full rounded-xl border border-slate-700/90 bg-navy-950/90 px-3 py-2.5 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
              >
                {USER_EXPOSURE_SITUATIONS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
              <p
                id={situationHelpId}
                className="text-[11px] leading-snug text-slate-400"
              >
                {activeSituation.description}
              </p>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor={languageSelectId}
                className="text-xs font-medium text-slate-300"
              >
                Explanation Language
              </label>
              <select
                id={languageSelectId}
                value={language}
                onChange={(e) =>
                  setLanguage(e.target.value as SupportedLanguage)
                }
                className="w-full rounded-xl border border-slate-700/90 bg-navy-950/90 px-3 py-2.5 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
              >
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor={notesInputId}
              className="text-xs font-medium text-slate-400"
            >
              Optional Notes (e.g., who contacted you or what they asked)
            </label>
            <input
              id={notesInputId}
              type="text"
              value={contextNotes}
              onChange={(e) => setContextNotes(e.target.value)}
              placeholder="Optional: Received on WhatsApp claiming to be HR..."
              className="w-full rounded-xl border border-slate-800 bg-navy-950/80 px-3.5 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-rose-500/35 bg-rose-950/35 px-4 py-3 text-sm text-rose-100"
            >
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0 text-rose-300"
                aria-hidden="true"
              />
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="text-xs text-slate-400">
              All Gemini API calls run exclusively on the Express backend.
            </p>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-2.5 text-sm font-semibold text-navy-950 shadow-lg shadow-cyan-500/20 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                  <span>Analyzing Evidence…</span>
                </>
              ) : (
                <>
                  <Shield className="h-4 w-4" aria-hidden="true" />
                  <span>Analyze with CyberRakshak AI</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {report && <UnifiedThreatReportCard report={report} />}
    </section>
  );
}
