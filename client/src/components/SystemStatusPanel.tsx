import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cpu,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import type { GeminiVerificationResponse } from '@cyberrakshak/shared';
import { useLanguage } from '../context/languageStore';
import type { UseHealthCheckResult } from '../hooks/useHealthCheck';
import { verifyGeminiConnection } from '../services/api';

interface SystemStatusPanelProps {
  health: UseHealthCheckResult;
}

interface ScopedVerification {
  healthTimestamp: string;
  result: GeminiVerificationResponse;
}

interface ScopedVerifyError {
  healthTimestamp: string;
  message: string;
}

export function SystemStatusPanel({ health }: SystemStatusPanelProps) {
  const { t } = useLanguage();
  const { state, data, errorMessage, refresh } = health;
  const [isOpen, setIsOpen] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [scopedVerification, setScopedVerification] =
    useState<ScopedVerification | null>(null);
  const [scopedVerifyError, setScopedVerifyError] =
    useState<ScopedVerifyError | null>(null);

  const panelBodyId = useId();
  const verifyRequestIdRef = useRef(0);
  const verifyAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      verifyRequestIdRef.current += 1;
      verifyAbortRef.current?.abort();
      verifyAbortRef.current = null;
    };
  }, []);

  const activeHealthTimestamp =
    state === 'connected' && data ? data.timestamp : null;

  const verification =
    activeHealthTimestamp &&
    scopedVerification?.healthTimestamp === activeHealthTimestamp
      ? scopedVerification.result
      : null;

  const verifyError =
    activeHealthTimestamp &&
    scopedVerifyError?.healthTimestamp === activeHealthTimestamp
      ? scopedVerifyError.message
      : null;

  function handleRefresh(): void {
    verifyRequestIdRef.current += 1;
    verifyAbortRef.current?.abort();
    verifyAbortRef.current = null;
    setVerifying(false);
    setScopedVerification(null);
    setScopedVerifyError(null);
    refresh();
  }

  async function handleVerifyGemini(): Promise<void> {
    if (!activeHealthTimestamp) {
      return;
    }

    verifyAbortRef.current?.abort();
    const controller = new AbortController();
    verifyAbortRef.current = controller;
    const requestId = ++verifyRequestIdRef.current;
    const targetTimestamp = activeHealthTimestamp;

    setVerifying(true);
    setScopedVerifyError(null);
    try {
      const result = await verifyGeminiConnection(controller.signal);
      if (controller.signal.aborted || verifyRequestIdRef.current !== requestId) {
        return;
      }
      setScopedVerification({ healthTimestamp: targetTimestamp, result });
    } catch (err: unknown) {
      if (controller.signal.aborted || verifyRequestIdRef.current !== requestId) {
        return;
      }
      setScopedVerification(null);
      setScopedVerifyError({
        healthTimestamp: targetTimestamp,
        message:
          err instanceof Error
            ? err.message
            : t.diagnostics.verifyErrorFallback,
      });
    } finally {
      if (verifyRequestIdRef.current === requestId) {
        verifyAbortRef.current = null;
        setVerifying(false);
      }
    }
  }

  return (
    <section
      aria-labelledby="system-health-heading"
      className="rounded-2xl border border-slate-800/90 bg-navy-900/65 p-4 shadow-lg shadow-black/25 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-cyan-400/25 bg-cyan-500/10 text-cyan-300">
            <Activity className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h2
              id="system-health-heading"
              className="text-sm font-semibold text-slate-100"
            >
              {t.diagnostics.heading}
            </h2>
            <p className="text-xs text-slate-400">{t.diagnostics.subtitle}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium ${
              state === 'connected'
                ? 'border-emerald-400/35 bg-emerald-950/40 text-emerald-200'
                : state === 'error'
                  ? 'border-amber-400/35 bg-amber-950/45 text-amber-200'
                  : 'border-cyan-400/30 bg-cyan-950/40 text-cyan-200'
            }`}
          >
            {state === 'connected' ? (
              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
            ) : state === 'error' ? (
              <AlertTriangle className="h-3 w-3" aria-hidden="true" />
            ) : (
              <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
            )}
            <span>
              {state === 'connected'
                ? t.diagnostics.backendConnected
                : state === 'error'
                  ? t.diagnostics.backendUnreachable
                  : t.diagnostics.checkingBackend}
            </span>
          </span>

          <button
            type="button"
            aria-expanded={isOpen}
            aria-controls={panelBodyId}
            onClick={() => setIsOpen((prev) => !prev)}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-700 bg-navy-950/85 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-cyan-400/40 hover:text-cyan-100"
          >
            <span>
              {isOpen
                ? t.diagnostics.hideDiagnostics
                : t.diagnostics.showDiagnostics}
            </span>
            {isOpen ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {isOpen && (
        <div
          id={panelBodyId}
          className="mt-4 space-y-4 border-t border-slate-800/80 pt-4 animate-cr-enter"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-slate-400">
              {t.diagnostics.endpointsLabel}{' '}
              <code className="text-cyan-300">/api/health</code>,{' '}
              <code className="text-cyan-300">/api/analyze/verify</code>
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void handleVerifyGemini()}
                disabled={verifying || state !== 'connected'}
                className="inline-flex min-h-[36px] items-center gap-2 rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-medium text-cyan-100 transition hover:bg-cyan-500/25 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Cpu
                  className={`h-3.5 w-3.5 ${verifying ? 'animate-pulse' : ''}`}
                  aria-hidden="true"
                />
                <span>
                  {verifying
                    ? t.diagnostics.testingGemini
                    : t.diagnostics.testGemini}
                </span>
              </button>

              <button
                type="button"
                onClick={handleRefresh}
                disabled={state === 'loading'}
                className="inline-flex min-h-[36px] items-center gap-2 rounded-lg border border-slate-700 bg-navy-950/85 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-cyan-400/35 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${state === 'loading' ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>{t.diagnostics.recheck}</span>
              </button>
            </div>
          </div>

          <div className="space-y-3" aria-live="polite">
            {state === 'loading' && (
              <p className="rounded-xl border border-slate-800 bg-navy-950/70 px-4 py-3 text-sm text-slate-300">
                {t.diagnostics.contactingHealth}
              </p>
            )}

            {state === 'error' && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-xl border border-amber-400/35 bg-amber-950/35 px-4 py-3 text-sm text-amber-100"
              >
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0 text-amber-300"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-medium">{t.diagnostics.unreachableTitle}</p>
                  <p className="mt-1 text-xs text-amber-200/85">
                    {errorMessage ?? t.diagnostics.unreachableHint}
                  </p>
                </div>
              </div>
            )}

            {state === 'connected' && data && (
              <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-slate-800/90 bg-navy-950/75 p-3.5">
                  <dt className="text-xs text-slate-400">
                    {t.diagnostics.serviceStatusLabel}
                  </dt>
                  <dd className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-emerald-300">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    <span className="uppercase">{data.status}</span>
                  </dd>
                </div>

                <div className="rounded-xl border border-slate-800/90 bg-navy-950/75 p-3.5">
                  <dt className="text-xs text-slate-400">
                    {t.diagnostics.envVersionLabel}
                  </dt>
                  <dd className="mt-1 text-sm font-medium text-slate-100">
                    {data.environment} • v{data.version}
                  </dd>
                </div>

                <div className="rounded-xl border border-slate-800/90 bg-navy-950/75 p-3.5">
                  <dt className="text-xs text-slate-400">
                    {t.diagnostics.uptimeLabel}
                  </dt>
                  <dd className="mt-1 text-sm font-medium text-slate-100 tabular-nums">
                    {data.uptimeSeconds.toFixed(1)}s
                  </dd>
                </div>

                <div className="rounded-xl border border-slate-800/90 bg-navy-950/75 p-3.5">
                  <dt className="text-xs text-slate-400">
                    {t.diagnostics.serverGeminiKeyLabel}
                  </dt>
                  <dd className="mt-1 text-sm font-medium text-slate-100">
                    {data.checks.geminiConfigured ? (
                      <span className="text-cyan-300">
                        {t.diagnostics.configuredServerSide}
                      </span>
                    ) : (
                      <span className="text-amber-300">
                        {t.diagnostics.notConfigured}
                      </span>
                    )}
                  </dd>
                </div>
              </dl>
            )}

            {verifyError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-rose-500/35 bg-rose-950/35 px-4 py-3 text-xs text-rose-100"
              >
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <span>{verifyError}</span>
              </div>
            )}

            {verification && (
              <div
                className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-4 py-3 text-xs ${
                  verification.connected
                    ? 'border-emerald-400/35 bg-emerald-950/35 text-emerald-100'
                    : 'border-amber-400/35 bg-amber-950/35 text-amber-100'
                }`}
              >
                <div className="flex items-center gap-2">
                  {verification.connected ? (
                    <CheckCircle2
                      className="h-4 w-4 text-emerald-300"
                      aria-hidden="true"
                    />
                  ) : (
                    <AlertTriangle
                      className="h-4 w-4 text-amber-300"
                      aria-hidden="true"
                    />
                  )}
                  <span className="font-medium">{verification.message}</span>
                </div>
                {verification.latencyMs !== undefined && (
                  <span className="text-slate-300 tabular-nums">
                    {t.diagnostics.latencyPrefix} {verification.latencyMs}ms
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
