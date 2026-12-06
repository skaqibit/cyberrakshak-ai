import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  RefreshCw,
} from 'lucide-react';
import { useState } from 'react';
import type { GeminiVerificationResponse } from '@cyberrakshak/shared';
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
  const { state, data, errorMessage, refresh } = health;
  const [verifying, setVerifying] = useState(false);
  const [scopedVerification, setScopedVerification] =
    useState<ScopedVerification | null>(null);
  const [scopedVerifyError, setScopedVerifyError] =
    useState<ScopedVerifyError | null>(null);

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
    setScopedVerification(null);
    setScopedVerifyError(null);
    refresh();
  }

  async function handleVerifyGemini(): Promise<void> {
    if (!activeHealthTimestamp) {
      return;
    }
    const targetTimestamp = activeHealthTimestamp;
    setVerifying(true);
    setScopedVerifyError(null);
    try {
      const result = await verifyGeminiConnection();
      setScopedVerification({ healthTimestamp: targetTimestamp, result });
    } catch (err: unknown) {
      setScopedVerification(null);
      setScopedVerifyError({
        healthTimestamp: targetTimestamp,
        message:
          err instanceof Error
            ? err.message
            : 'Unable to verify Gemini API connection.',
      });
    } finally {
      setVerifying(false);
    }
  }

  return (
    <section
      aria-labelledby="system-health-heading"
      className="rounded-2xl border border-cyan-500/20 bg-navy-900/80 p-6 shadow-xl shadow-black/30"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-cyan-400/25 bg-cyan-500/10 text-cyan-300">
            <Activity className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h2
              id="system-health-heading"
              className="text-base font-semibold text-slate-100"
            >
              Backend &amp; Gemini Telemetry
            </h2>
            <p className="text-xs text-slate-400">
              Server-side status via{' '}
              <code className="text-cyan-300">/api/health</code> and{' '}
              <code className="text-cyan-300">/api/analyze/verify</code>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void handleVerifyGemini()}
            disabled={verifying || state !== 'connected'}
            className="inline-flex items-center gap-2 rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-medium text-cyan-200 transition hover:bg-cyan-500/25 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Cpu
              className={`h-3.5 w-3.5 ${verifying ? 'animate-pulse' : ''}`}
              aria-hidden="true"
            />
            <span>
              {verifying ? 'Testing Gemini…' : 'Test Gemini Connection'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={state === 'loading'}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-navy-950/80 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-cyan-400/35 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${state === 'loading' ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>Re-check</span>
          </button>
        </div>
      </div>

      <div className="mt-5 space-y-3" aria-live="polite">
        {state === 'loading' && (
          <p className="rounded-xl border border-slate-800 bg-navy-950/70 px-4 py-3 text-sm text-slate-300">
            Contacting backend health endpoint…
          </p>
        )}

        {state === 'error' && (
          <div className="flex items-start gap-3 rounded-xl border border-amber-400/30 bg-amber-950/30 px-4 py-3 text-sm text-amber-100">
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0 text-amber-300"
              aria-hidden="true"
            />
            <div>
              <p className="font-medium">
                Backend API is currently unreachable.
              </p>
              <p className="mt-1 text-xs text-amber-200/80">
                {errorMessage ??
                  'Start the Express server on port 4000 and retry.'}
              </p>
            </div>
          </div>
        )}

        {state === 'connected' && data && (
          <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-800/90 bg-navy-950/75 p-3.5">
              <dt className="text-xs text-slate-400">Service Status</dt>
              <dd className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-emerald-300">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span className="uppercase">{data.status}</span>
              </dd>
            </div>

            <div className="rounded-xl border border-slate-800/90 bg-navy-950/75 p-3.5">
              <dt className="text-xs text-slate-400">
                Environment &amp; Version
              </dt>
              <dd className="mt-1 text-sm font-medium text-slate-100">
                {data.environment} • v{data.version}
              </dd>
            </div>

            <div className="rounded-xl border border-slate-800/90 bg-navy-950/75 p-3.5">
              <dt className="text-xs text-slate-400">API Uptime</dt>
              <dd className="mt-1 text-sm font-medium text-slate-100">
                {data.uptimeSeconds.toFixed(1)}s
              </dd>
            </div>

            <div className="rounded-xl border border-slate-800/90 bg-navy-950/75 p-3.5">
              <dt className="text-xs text-slate-400">Server Gemini Key</dt>
              <dd className="mt-1 text-sm font-medium text-slate-100">
                {data.checks.geminiConfigured ? (
                  <span className="text-cyan-300">
                    Configured (server-side)
                  </span>
                ) : (
                  <span className="text-amber-300">Not configured</span>
                )}
              </dd>
            </div>
          </dl>
        )}

        {verifyError && (
          <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-950/30 px-4 py-3 text-xs text-rose-200">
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
                ? 'border-emerald-400/30 bg-emerald-950/30 text-emerald-100'
                : 'border-amber-400/30 bg-amber-950/30 text-amber-100'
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
              <span className="text-slate-300">
                Latency: {verification.latencyMs}ms
              </span>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
