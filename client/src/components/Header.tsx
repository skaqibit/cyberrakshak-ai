import { ShieldCheck } from 'lucide-react';
import type { HealthConnectionState } from '../hooks/useHealthCheck';

interface HeaderProps {
  connectionState: HealthConnectionState;
}

const STATUS_BADGE_CONFIG: Record<
  HealthConnectionState,
  { label: string; dotClass: string; badgeClass: string }
> = {
  loading: {
    label: 'Checking API…',
    dotClass: 'bg-cyan-300 animate-pulse',
    badgeClass: 'border-cyan-400/30 bg-cyan-950/50 text-cyan-200',
  },
  connected: {
    label: 'API Online',
    dotClass: 'bg-emerald-400',
    badgeClass: 'border-emerald-400/35 bg-emerald-950/50 text-emerald-200',
  },
  error: {
    label: 'API Unreachable',
    dotClass: 'bg-amber-400',
    badgeClass: 'border-amber-400/35 bg-amber-950/50 text-amber-200',
  },
};

export function Header({ connectionState }: HeaderProps) {
  const status = STATUS_BADGE_CONFIG[connectionState];

  return (
    <header className="sticky top-0 z-20 border-b border-cyan-500/15 bg-navy-950/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-500/10 text-cyan-300 shadow-[0_0_24px_rgba(34,211,238,0.18)]">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-base font-semibold tracking-tight text-slate-50 sm:text-lg">
              CyberRakshak AI
            </p>
            <p className="text-xs font-medium tracking-wider text-cyan-300/90 uppercase">
              Detect. Understand. Protect.
            </p>
          </div>
        </div>

        <nav aria-label="System and event context" className="flex items-center gap-3">
          <span className="hidden rounded-full border border-slate-700/80 bg-navy-900/90 px-3 py-1 text-xs font-medium text-slate-300 sm:inline-flex">
            PromptWars × Hoollow 1.0 • Societal Benefit
          </span>

          <div
            role="status"
            aria-live="polite"
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${status.badgeClass}`}
          >
            <span
              className={`h-2 w-2 rounded-full ${status.dotClass}`}
              aria-hidden="true"
            />
            <span>{status.label}</span>
          </div>
        </nav>
      </div>
    </header>
  );
}
