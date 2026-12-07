import {
  AlertTriangle,
  CheckCircle2,
  Image as ImageIcon,
  Layers,
  Link2,
  Loader2,
  MessageSquareWarning,
  RotateCcw,
  Shield,
  ShieldAlert,
  Sparkles,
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
  type KeyboardEvent,
} from 'react';
import {
  AllowedScreenshotMimeTypeSchema,
  UI_LANGUAGES,
  UiLanguageSchema,
  UserExposureSituationSchema,
  getLocalizedThreatChannels,
  getLocalizedUserSituations,
  type AllowedScreenshotMimeType,
  type AnalysisMode,
  type MultimodalAnalysisRequest,
  type UnifiedThreatReport,
  type UserExposureSituation,
} from '@cyberrakshak/shared';
import { useLanguage } from '../context/languageStore';
import { submitMultimodalAnalysis } from '../services/api';
import { resolveRovingIndex } from '../utils/keyboardNavigation';
import { UnifiedThreatReportCard } from './UnifiedThreatReportCard';

const CHANNEL_ICONS: Record<AnalysisMode, LucideIcon> = {
  combined: Layers,
  text: MessageSquareWarning,
  screenshot: ImageIcon,
  url: Link2,
};

const MAX_FILE_BYTES = 3 * 1024 * 1024; // Keep base64 JSON payload safely within Vercel's 4.5 MB request limit

const SAMPLE_PHISHING_SMS =
  'URGENT: Your bank KYC is suspended today. Verify your account immediately at http://secure-kyc-update-alert.example/login or your debit card will be blocked within 2 hours.';

const SAMPLE_SUSPICIOUS_URL =
  'https://paypa1-account-verification.example.com/auth/confirm?session=urgent';

const SAMPLE_BENIGN_URL = 'https://example.com/login';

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
  const { language, setLanguage, t } = useLanguage();
  const [activeMode, setActiveMode] = useState<AnalysisMode>('combined');
  const [messageText, setMessageText] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [situation, setSituation] =
    useState<UserExposureSituation>('received_only');
  const [contextNotes, setContextNotes] = useState('');
  const [screenshotFile, setScreenshotFile] =
    useState<SelectedScreenshotState | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [validationScope, setValidationScope] = useState<
    'text' | 'url' | 'screenshot' | 'combined' | null
  >(null);
  const [validationFocusNonce, setValidationFocusNonce] = useState(0);
  const [report, setReport] = useState<UnifiedThreatReport | null>(null);

  const fileInputId = useId();
  const messageInputId = useId();
  const urlInputId = useId();
  const screenshotHintsId = useId();
  const screenshotFormatsHintId = useId();
  const situationSelectId = useId();
  const situationHelpId = useId();
  const languageSelectId = useId();
  const notesInputId = useId();
  const errorAlertId = useId();
  const tabIdPrefix = useId();
  const panelId = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const errorAlertRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Record<AnalysisMode, HTMLButtonElement | null>>({
    combined: null,
    text: null,
    screenshot: null,
    url: null,
  });
  const activeObjectUrlRef = useRef<string | null>(null);
  const submitAbortRef = useRef<AbortController | null>(null);
  const submitRequestIdRef = useRef(0);
  const fileReadIdRef = useRef(0);
  const mountedRef = useRef(true);

  const localizedChannels = getLocalizedThreatChannels(language);
  const localizedSituations = getLocalizedUserSituations(language);

  // Revoke active object URLs and abort any in-flight scan request on unmount
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      submitRequestIdRef.current += 1;
      fileReadIdRef.current += 1;
      submitAbortRef.current?.abort();
      submitAbortRef.current = null;
      if (activeObjectUrlRef.current) {
        URL.revokeObjectURL(activeObjectUrlRef.current);
        activeObjectUrlRef.current = null;
      }
    };
  }, []);

  // Move focus to the validation alert when client-side submit validation fails
  useEffect(() => {
    if (validationFocusNonce > 0 && errorMessage) {
      errorAlertRef.current?.focus();
    }
  }, [validationFocusNonce, errorMessage]);

  function clearScreenshot(): void {
    fileReadIdRef.current += 1;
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
    setValidationScope(null);
  }

  function handleTabKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    currentIndex: number
  ): void {
    const nextIndex = resolveRovingIndex(
      event.key,
      currentIndex,
      localizedChannels.length
    );
    if (nextIndex === null) {
      return;
    }

    const nextChannel = localizedChannels[nextIndex];
    if (!nextChannel) {
      return;
    }

    event.preventDefault();
    handleModeSelect(nextChannel.id);
    tabRefs.current[nextChannel.id]?.focus();
  }

  function handleClearAll(): void {
    submitRequestIdRef.current += 1;
    submitAbortRef.current?.abort();
    submitAbortRef.current = null;
    setSubmitting(false);
    setMessageText('');
    setUrlInput('');
    setContextNotes('');
    setSituation('received_only');
    setErrorMessage(null);
    setValidationScope(null);
    setReport(null);
    clearScreenshot();
  }

  async function processSelectedFile(file: File): Promise<void> {
    setErrorMessage(null);
    setValidationScope(null);
    const readId = ++fileReadIdRef.current;

    const parsedMime = AllowedScreenshotMimeTypeSchema.safeParse(file.type);
    if (!parsedMime.success) {
      setErrorMessage(t.workbench.errors.unsupportedFileType);
      setValidationScope('screenshot');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return;
    }

    if (file.size === 0 || file.size > MAX_FILE_BYTES) {
      setErrorMessage(t.workbench.errors.invalidFileSize);
      setValidationScope('screenshot');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return;
    }

    try {
      const base64 = await readFileAsBase64(file);
      if (!mountedRef.current || fileReadIdRef.current !== readId) {
        return;
      }

      const nextObjectUrl = URL.createObjectURL(file);
      if (activeObjectUrlRef.current) {
        URL.revokeObjectURL(activeObjectUrlRef.current);
      }
      activeObjectUrlRef.current = nextObjectUrl;

      setScreenshotFile({
        name: file.name,
        mimeType: parsedMime.data,
        base64,
        objectUrl: nextObjectUrl,
        sizeKb: Math.max(1, Math.round(file.size / 1024)),
      });
    } catch (err: unknown) {
      if (!mountedRef.current || fileReadIdRef.current !== readId) {
        return;
      }
      setErrorMessage(
        err instanceof Error ? err.message : t.workbench.errors.unreadableFile
      );
      setValidationScope('screenshot');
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
    setValidationScope(null);

    const includeText = activeMode === 'combined' || activeMode === 'text';
    const includeScreenshot =
      activeMode === 'combined' || activeMode === 'screenshot';
    const includeUrl = activeMode === 'combined' || activeMode === 'url';

    const trimmedText = includeText ? messageText.trim() : '';
    const trimmedUrl = includeUrl ? urlInput.trim() : '';
    const activeScreenshot = includeScreenshot ? screenshotFile : null;

    if (activeMode === 'text' && !trimmedText) {
      setErrorMessage(t.workbench.errors.missingText);
      setValidationScope('text');
      setValidationFocusNonce((prev) => prev + 1);
      return;
    }
    if (activeMode === 'url' && !trimmedUrl) {
      setErrorMessage(t.workbench.errors.missingUrl);
      setValidationScope('url');
      setValidationFocusNonce((prev) => prev + 1);
      return;
    }
    if (activeMode === 'screenshot' && !activeScreenshot) {
      setErrorMessage(t.workbench.errors.missingScreenshot);
      setValidationScope('screenshot');
      setValidationFocusNonce((prev) => prev + 1);
      return;
    }
    if (!trimmedText && !trimmedUrl && !activeScreenshot) {
      setErrorMessage(t.workbench.errors.missingAnyInput);
      setValidationScope('combined');
      setValidationFocusNonce((prev) => prev + 1);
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

    submitAbortRef.current?.abort();
    const controller = new AbortController();
    submitAbortRef.current = controller;
    const requestId = ++submitRequestIdRef.current;

    setSubmitting(true);
    try {
      const analysis = await submitMultimodalAnalysis(
        payload,
        controller.signal
      );
      if (controller.signal.aborted || submitRequestIdRef.current !== requestId) {
        return;
      }
      setReport(analysis);
    } catch (err: unknown) {
      if (controller.signal.aborted || submitRequestIdRef.current !== requestId) {
        return;
      }
      setErrorMessage(
        err instanceof Error
          ? err.message
          : t.workbench.errors.analysisFailed
      );
    } finally {
      if (submitRequestIdRef.current === requestId) {
        submitAbortRef.current = null;
        setSubmitting(false);
      }
    }
  }

  const activeDescriptor =
    localizedChannels.find((channel) => channel.id === activeMode) ??
    localizedChannels[0];

  const activeSituation =
    localizedSituations.find((item) => item.id === situation) ??
    localizedSituations[0];

  const showTextField = activeMode === 'combined' || activeMode === 'text';
  const showScreenshotField =
    activeMode === 'combined' || activeMode === 'screenshot';
  const showUrlField = activeMode === 'combined' || activeMode === 'url';

  const hasTextReady = messageText.trim().length > 0;
  const hasUrlReady = urlInput.trim().length > 0;
  const hasScreenshotReady = screenshotFile !== null;
  const readyChannelCount =
    Number(hasTextReady) + Number(hasUrlReady) + Number(hasScreenshotReady);

  const screenshotDescribedBy = [
    screenshotHintsId,
    !screenshotFile ? screenshotFormatsHintId : null,
    errorMessage ? errorAlertId : null,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <section aria-labelledby="workbench-heading" className="space-y-6">
      <div className="rounded-2xl border border-cyan-500/20 bg-navy-900/85 p-5 shadow-xl shadow-black/35 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2
                id="workbench-heading"
                className="text-lg font-semibold text-slate-100 sm:text-xl"
              >
                {t.workbench.heading}
              </h2>
              {readyChannelCount > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full border border-cyan-500/35 bg-cyan-500/10 px-2.5 py-0.5 text-[11px] font-medium text-cyan-200">
                  <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>
                    {readyChannelCount}{' '}
                    {readyChannelCount === 1
                      ? t.workbench.inputReadySingular
                      : t.workbench.inputReadyPlural}
                  </span>
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-slate-400">
              {activeDescriptor?.summary ?? ''}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClearAll}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-700 bg-navy-950/80 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-cyan-400/40 hover:text-slate-100"
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{t.workbench.clearReset}</span>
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
            <strong className="text-cyan-200">{t.workbench.privacyLead}</strong>{' '}
            {t.workbench.privacyBeforeBold}{' '}
            <strong className="text-slate-100">
              {t.workbench.privacyBold}
            </strong>{' '}
            {t.workbench.privacyAfterBold}
          </p>
        </div>

        {/* Mode Tabs */}
        <div
          role="tablist"
          aria-label={t.workbench.modesAria}
          className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4"
        >
          {localizedChannels.map((channel, index) => {
            const Icon = CHANNEL_ICONS[channel.id];
            const selected = activeMode === channel.id;
            const channelReady =
              (channel.id === 'text' && hasTextReady) ||
              (channel.id === 'url' && hasUrlReady) ||
              (channel.id === 'screenshot' && hasScreenshotReady) ||
              (channel.id === 'combined' && readyChannelCount > 0);
            return (
              <button
                key={channel.id}
                ref={(el) => {
                  tabRefs.current[channel.id] = el;
                }}
                id={`${tabIdPrefix}-tab-${channel.id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={panelId}
                tabIndex={selected ? 0 : -1}
                onClick={() => handleModeSelect(channel.id)}
                onKeyDown={(e) => handleTabKeyDown(e, index)}
                className={`flex min-h-[44px] items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs font-medium transition sm:px-3.5 sm:text-sm ${
                  selected
                    ? 'border-cyan-400/60 bg-cyan-500/15 text-cyan-100 shadow-[0_0_20px_rgba(34,211,238,0.12)]'
                    : 'border-slate-800 bg-navy-950/70 text-slate-300 hover:border-cyan-500/30 hover:text-slate-100'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      selected ? 'text-cyan-300' : 'text-slate-400'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="leading-snug break-words">
                    {channel.shortLabel}
                  </span>
                </span>
                {channelReady && (
                  <span
                    className="h-2 w-2 shrink-0 rounded-full bg-cyan-300"
                    title={t.workbench.evidenceAttached}
                    aria-label={t.workbench.evidenceAttached}
                  />
                )}
              </button>
            );
          })}
        </div>

        <div
          id={panelId}
          role="tabpanel"
          aria-labelledby={`${tabIdPrefix}-tab-${activeMode}`}
          className="mt-5"
        >
          <form
            onSubmit={(e) => void handleSubmit(e)}
            aria-describedby={
              errorMessage && validationScope === 'combined'
                ? errorAlertId
                : undefined
            }
            className="space-y-5"
          >
            {showTextField && (
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor={messageInputId}
                    className="text-xs font-medium text-slate-300"
                  >
                    {t.workbench.textLabel}
                    {activeMode === 'combined' && t.workbench.optionalInCombined}
                  </label>
                  <button
                    type="button"
                    onClick={() => setMessageText(SAMPLE_PHISHING_SMS)}
                    className="min-h-[32px] rounded-md px-2 py-1 text-xs font-medium text-cyan-300 transition hover:bg-cyan-500/10 hover:text-cyan-200"
                  >
                    {t.workbench.loadSampleSms}
                  </button>
                </div>
                <textarea
                  id={messageInputId}
                  rows={4}
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  aria-invalid={Boolean(
                    errorMessage && activeMode === 'text' && !hasTextReady
                  )}
                  aria-describedby={errorMessage ? errorAlertId : undefined}
                  placeholder={t.workbench.textPlaceholder}
                  className="w-full rounded-xl border border-slate-700/90 bg-navy-950/90 p-3.5 text-sm leading-relaxed text-slate-100 placeholder:text-slate-400/80 focus:border-cyan-400 focus:outline-none"
                />
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                  <span>{t.workbench.textHint}</span>
                  <span
                    className={
                      messageText.length > 7500
                        ? 'font-medium text-amber-300'
                        : 'text-slate-400'
                    }
                  >
                    {messageText.length.toLocaleString()}{' '}
                    {t.workbench.charactersLabel}
                  </span>
                </div>
              </div>
            )}

            {showUrlField && (
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor={urlInputId}
                    className="text-xs font-medium text-slate-300"
                  >
                    {t.workbench.urlLabel}
                    {activeMode === 'combined' && t.workbench.optionalInCombined}
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setUrlInput(SAMPLE_BENIGN_URL)}
                      className="min-h-[32px] rounded-md px-2 py-1 text-xs font-medium text-slate-300 transition hover:bg-slate-800 hover:text-slate-100"
                    >
                      {t.workbench.loadSafeUrl}
                    </button>
                    <button
                      type="button"
                      onClick={() => setUrlInput(SAMPLE_SUSPICIOUS_URL)}
                      className="min-h-[32px] rounded-md px-2 py-1 text-xs font-medium text-cyan-300 transition hover:bg-cyan-500/10 hover:text-cyan-200"
                    >
                      {t.workbench.loadLookalikeUrl}
                    </button>
                  </div>
                </div>
                <input
                  id={urlInputId}
                  type="text"
                  inputMode="url"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  aria-invalid={Boolean(
                    errorMessage && activeMode === 'url' && !hasUrlReady
                  )}
                  aria-describedby={errorMessage ? errorAlertId : undefined}
                  placeholder={t.workbench.urlPlaceholder}
                  className="w-full rounded-xl border border-slate-700/90 bg-navy-950/90 px-3.5 py-2.5 font-mono text-sm text-slate-100 placeholder:font-sans placeholder:text-slate-400/80 focus:border-cyan-400 focus:outline-none"
                />
                <p className="text-[11px] text-slate-400">
                  {t.workbench.urlHint}
                </p>
              </div>
            )}

            {showScreenshotField && (
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-300">
                    {t.workbench.screenshotLabel}
                    {activeMode === 'combined' && t.workbench.optionalInCombined}
                  </span>
                  <div
                    id={screenshotHintsId}
                    className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400"
                  >
                    <span className="rounded border border-slate-700 bg-navy-950 px-1.5 py-0.5 font-mono text-[10px]">
                      PNG
                    </span>
                    <span className="rounded border border-slate-700 bg-navy-950 px-1.5 py-0.5 font-mono text-[10px]">
                      JPEG
                    </span>
                    <span className="rounded border border-slate-700 bg-navy-950 px-1.5 py-0.5 font-mono text-[10px]">
                      WebP
                    </span>
                    <span>{t.workbench.maxFileBadge}</span>
                  </div>
                </div>

                <input
                  ref={fileInputRef}
                  id={fileInputId}
                  type="file"
                  aria-label={t.workbench.uploadAriaLabel}
                  aria-describedby={screenshotDescribedBy}
                  aria-invalid={Boolean(
                    errorMessage &&
                      validationScope === 'screenshot' &&
                      !hasScreenshotReady
                  )}
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => void handleFileChange(e)}
                  className="peer sr-only"
                />

                {!screenshotFile ? (
                  <label
                    htmlFor={fileInputId}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={(e) => void handleDrop(e)}
                    className={`flex cursor-pointer flex-col items-center justify-center gap-2.5 rounded-xl border-2 border-dashed px-4 py-8 text-center transition peer-focus-visible:border-cyan-400 peer-focus-visible:ring-2 peer-focus-visible:ring-cyan-400 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-navy-950 ${
                      isDragging
                        ? 'border-cyan-300 bg-cyan-500/15 shadow-[0_0_24px_rgba(34,211,238,0.18)]'
                        : 'border-cyan-500/35 bg-navy-950/70 hover:border-cyan-400/60 hover:bg-navy-950'
                    }`}
                  >
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-500/10 text-cyan-300">
                      <Upload className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div className="space-y-1">
                      <span className="block text-sm font-medium text-slate-100">
                        {isDragging
                          ? t.workbench.dropToAttach
                          : t.workbench.dragOrClick}
                      </span>
                      <span
                        id={screenshotFormatsHintId}
                        className="block text-xs text-slate-400"
                      >
                        {t.workbench.screenshotFormatsHint}
                      </span>
                    </div>
                  </label>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-cyan-500/35 bg-navy-950/90 p-3.5">
                    <div className="flex min-w-0 items-center gap-3.5">
                      <img
                        src={screenshotFile.objectUrl}
                        alt={t.workbench.screenshotPreviewAlt}
                        className="h-20 w-24 shrink-0 rounded-lg border border-slate-700 bg-navy-900 object-cover"
                      />
                      <div className="min-w-0 space-y-1">
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-200">
                          <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <span>{t.workbench.readyForInspection}</span>
                        </span>
                        <p className="max-w-[220px] truncate text-sm font-medium text-slate-100 sm:max-w-xs">
                          {screenshotFile.name}
                        </p>
                        <p className="text-xs text-slate-400">
                          {screenshotFile.mimeType} • {screenshotFile.sizeKb} KB
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="min-h-[36px] cursor-pointer rounded-lg border border-slate-700 bg-navy-900 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-cyan-400/50 hover:text-cyan-200"
                      >
                        {t.workbench.replaceImage}
                      </button>
                      <button
                        type="button"
                        onClick={clearScreenshot}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-rose-400/40 hover:text-rose-200"
                      >
                        <Trash2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{t.workbench.removeImage}</span>
                      </button>
                    </div>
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
                  {t.workbench.situationLabel}
                </label>
                <select
                  id={situationSelectId}
                  aria-describedby={situationHelpId}
                  value={situation}
                  onChange={(e) => {
                    const parsed = UserExposureSituationSchema.safeParse(
                      e.target.value
                    );
                    if (parsed.success) {
                      setSituation(parsed.data);
                    }
                  }}
                  className="w-full rounded-xl border border-slate-700/90 bg-navy-950/90 px-3 py-2.5 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
                >
                  {localizedSituations.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.label}
                    </option>
                  ))}
                </select>
                <p
                  id={situationHelpId}
                  className="text-[11px] leading-snug text-slate-400"
                >
                  {activeSituation?.description ?? ''}
                </p>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor={languageSelectId}
                  className="text-xs font-medium text-slate-300"
                >
                  {t.workbench.languageLabel}
                </label>
                <select
                  id={languageSelectId}
                  value={language}
                  onChange={(e) => {
                    const parsed = UiLanguageSchema.safeParse(e.target.value);
                    if (parsed.success) {
                      setLanguage(parsed.data);
                    }
                  }}
                  className="w-full rounded-xl border border-slate-700/90 bg-navy-950/90 px-3 py-2.5 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
                >
                  {UI_LANGUAGES.map((lang) => (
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
                {t.workbench.notesLabel}
              </label>
              <input
                id={notesInputId}
                type="text"
                value={contextNotes}
                onChange={(e) => setContextNotes(e.target.value)}
                placeholder={t.workbench.notesPlaceholder}
                className="w-full rounded-xl border border-slate-800 bg-navy-950/80 px-3.5 py-2 text-sm text-slate-100 placeholder:text-slate-400/80 focus:border-cyan-400 focus:outline-none"
              />
            </div>

            {errorMessage && (
              <div
                ref={errorAlertRef}
                id={errorAlertId}
                role="alert"
                tabIndex={-1}
                className="flex items-start gap-2.5 rounded-xl border border-rose-500/35 bg-rose-950/35 px-4 py-3 text-sm text-rose-100"
              >
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0 text-rose-300"
                  aria-hidden="true"
                />
                <span>{errorMessage}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-3">
              <p className="text-xs text-slate-400">
                {t.workbench.serverOnlyNote}
              </p>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-cyan-400 px-5 py-2.5 text-sm font-semibold text-navy-950 shadow-lg shadow-cyan-500/20 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {submitting ? (
                  <>
                    <Loader2
                      className="h-4 w-4 shrink-0 animate-spin"
                      aria-hidden="true"
                    />
                    <span>{t.workbench.analyzingBtn}</span>
                  </>
                ) : (
                  <>
                    <Shield className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{t.workbench.analyzeBtn}</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Screen reader status announcement when report becomes ready */}
      <div className="sr-only" role="status" aria-live="polite">
        {!submitting && report
          ? t.workbench.reportReadyAnnouncement(
              t.report.riskLabels[report.riskLevel],
              report.headline
            )
          : ''}
      </div>

      {submitting && (
        <div
          role="status"
          aria-live="polite"
          className="animate-cr-enter rounded-2xl border border-cyan-500/25 bg-navy-900/85 p-6 shadow-xl shadow-black/30"
        >
          <div className="flex items-start gap-3">
            <Loader2
              className="mt-0.5 h-5 w-5 shrink-0 animate-spin text-cyan-300"
              aria-hidden="true"
            />
            <div className="space-y-1">
              <p className="text-sm font-semibold text-slate-100">
                {t.workbench.loadingTitle}
              </p>
              <p className="text-xs leading-relaxed text-slate-400">
                {t.workbench.loadingDetail}
              </p>
            </div>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="h-16 animate-pulse rounded-xl border border-slate-800 bg-navy-950/80" />
            <div className="h-16 animate-pulse rounded-xl border border-slate-800 bg-navy-950/80" />
            <div className="h-16 animate-pulse rounded-xl border border-slate-800 bg-navy-950/80" />
          </div>
        </div>
      )}

      {!submitting && !report && (
        <div className="rounded-2xl border border-slate-800/80 bg-navy-900/50 px-5 py-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold tracking-wider text-cyan-300 uppercase">
              {t.workbench.previewHeading}
            </p>
            <span className="text-xs text-slate-400">
              {t.workbench.previewTag}
            </span>
          </div>
          <div className="mt-3 grid grid-cols-1 gap-3 text-xs sm:grid-cols-3">
            <div className="rounded-xl border border-slate-800/90 bg-navy-950/60 p-3">
              <p className="font-semibold text-slate-200">
                {t.workbench.previewDetectTitle}
              </p>
              <p className="mt-1 text-slate-400">
                {t.workbench.previewDetectDesc}
              </p>
            </div>
            <div className="rounded-xl border border-slate-800/90 bg-navy-950/60 p-3">
              <p className="font-semibold text-slate-200">
                {t.workbench.previewUnderstandTitle}
              </p>
              <p className="mt-1 text-slate-400">
                {t.workbench.previewUnderstandDesc}
              </p>
            </div>
            <div className="rounded-xl border border-slate-800/90 bg-navy-950/60 p-3">
              <p className="font-semibold text-slate-200">
                {t.workbench.previewProtectTitle}
              </p>
              <p className="mt-1 text-slate-400">
                {t.workbench.previewProtectDesc}
              </p>
            </div>
          </div>
        </div>
      )}

      {!submitting && report && <UnifiedThreatReportCard report={report} />}
    </section>
  );
}
