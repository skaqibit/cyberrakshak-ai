import {
  AlertTriangle,
  CheckCircle2,
  Languages,
  LifeBuoy,
  Loader2,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react';
import { useId } from 'react';
import { UI_LANGUAGES, UiLanguageSchema } from '@cyberrakshak/shared';
import { useLanguage } from '../context/languageStore';
import type { HealthConnectionState } from '../hooks/useHealthCheck';

interface HeaderProps {
  connectionState: HealthConnectionState;
}

const STATUS_STYLE_CONFIG: Record<
  HealthConnectionState,
  {
    icon: LucideIcon;
    iconClass: string;
    badgeClass: string;
  }
> = {
  loading: {
    icon: Loader2,
    iconClass: 'animate-spin text-cyan-300',
    badgeClass: 'border-cyan-400/30 bg-cyan-950/50 text-cyan-100',
  },
  connected: {
    icon: CheckCircle2,
    iconClass: 'text-emerald-300',
    badgeClass: 'border-emerald-400/35 bg-emerald-950/50 text-emerald-100',
  },
  error: {
    icon: AlertTriangle,
    iconClass: 'text-amber-300',
    badgeClass: 'border-amber-400/40 bg-amber-950/55 text-amber-100',
  },
};

export function Header({ connectionState }: HeaderProps) {
  const { language, setLanguage, t } = useLanguage();
  const languageSelectId = useId();
  const statusStyle = STATUS_STYLE_CONFIG[connectionState];
  const StatusIcon = statusStyle.icon;
  const statusLabel = t.header.status[connectionState];

  return (
    <header className="sticky top-0 z-20 border-b border-cyan-500/15 bg-navy-950/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-400/35 bg-cyan-500/12 text-cyan-300 shadow-[0_0_24px_rgba(34,211,238,0.18)]">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-base font-semibold tracking-tight text-slate-50 sm:text-lg">
              CyberRakshak AI
            </p>
            <p className="text-[11px] font-semibold tracking-widest text-cyan-300 uppercase">
              {t.header.tagline}
            </p>
          </div>
        </div>

        <nav
          aria-label={t.header.navAria}
          className="flex flex-wrap items-center gap-2 sm:gap-2.5"
        >
          <div className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-cyan-500/35 bg-navy-900/90 px-2.5 py-1 text-xs text-slate-200">
            <Languages className="h-3.5 w-3.5 shrink-0 text-cyan-300" aria-hidden="true" />
            <label htmlFor={languageSelectId} className="sr-only">
              {t.header.languageLabel}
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
              className="cursor-pointer bg-transparent pr-1 text-xs font-medium text-slate-100 focus:outline-none"
            >
              {UI_LANGUAGES.map((item) => (
                <option
                  key={item.code}
                  value={item.code}
                  className="bg-navy-950 text-slate-100"
                >
                  {item.nativeLabel}
                </option>
              ))}
            </select>
          </div>

          <a
            href="#emergency-recovery"
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-rose-400/40 bg-rose-950/45 px-3 py-1 text-xs font-semibold text-rose-100 transition hover:border-rose-300/60 hover:bg-rose-950/70"
          >
            <LifeBuoy className="h-3.5 w-3.5 shrink-0 text-rose-300" aria-hidden="true" />
            <span>{t.header.emergencyRecovery}</span>
          </a>

          <span className="hidden rounded-full border border-slate-700/80 bg-navy-900/90 px-3 py-1 text-xs font-medium text-slate-300 lg:inline-flex">
            {t.header.hackathonBadge}
          </span>

          <div
            role="status"
            aria-live="polite"
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${statusStyle.badgeClass}`}
          >
            <StatusIcon
              className={`h-3.5 w-3.5 shrink-0 ${statusStyle.iconClass}`}
              aria-hidden="true"
            />
            <span>{statusLabel}</span>
          </div>
        </nav>
      </div>
    </header>
  );
}
