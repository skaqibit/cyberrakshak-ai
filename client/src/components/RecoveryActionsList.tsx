import {
  AlertOctagon,
  AlertTriangle,
  ExternalLink,
  Info,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react';
import type {
  RecommendedAction,
  RecommendedActionPriority,
} from '@cyberrakshak/shared';
import { useLanguage } from '../context/languageStore';

interface RecoveryActionsListProps {
  actions: readonly RecommendedAction[];
}

const ACTION_PRIORITY_STYLE: Record<
  RecommendedActionPriority,
  { style: string; icon: LucideIcon }
> = {
  immediate: {
    style: 'border-rose-400/50 bg-rose-950/55 text-rose-100',
    icon: AlertOctagon,
  },
  urgent: {
    style: 'border-orange-400/45 bg-orange-950/45 text-orange-100',
    icon: AlertTriangle,
  },
  recommended: {
    style: 'border-cyan-400/40 bg-cyan-950/45 text-cyan-100',
    icon: ShieldCheck,
  },
  preventive: {
    style: 'border-slate-600 bg-navy-950/80 text-slate-200',
    icon: Info,
  },
};

export function RecoveryActionsList({ actions }: RecoveryActionsListProps) {
  const { t } = useLanguage();

  return (
    <ul className="space-y-3">
      {actions.map((item, index) => {
        const meta = ACTION_PRIORITY_STYLE[item.priority];
        const PriorityIcon = meta.icon;
        const priorityLabel = t.recovery.actionPriorities[item.priority];
        const categoryLabel = t.recovery.actionCategories[item.category];

        return (
          <li
            key={`${item.action}-${index}`}
            className="rounded-xl border border-slate-800/90 bg-navy-950/80 p-4 transition-colors hover:border-cyan-500/25"
          >
            <div className="flex items-start gap-3">
              <div
                className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${meta.style}`}
                aria-hidden="true"
              >
                <PriorityIcon className="h-3.5 w-3.5" />
              </div>

              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase ${meta.style}`}
                  >
                    <PriorityIcon className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>{priorityLabel}</span>
                  </span>

                  <span className="text-[11px] font-medium tracking-wide text-slate-300 uppercase">
                    {categoryLabel}
                  </span>

                  <span className="rounded border border-slate-700/90 bg-navy-900 px-2 py-0.5 text-[10px] font-medium text-slate-300">
                    {item.source === 'deterministic_recovery_engine'
                      ? t.recovery.deterministicSource
                      : t.recovery.aiSupplementSource}
                  </span>
                </div>

                <p className="text-sm leading-snug font-semibold text-slate-50">
                  {item.action}
                </p>
                <p className="text-xs leading-relaxed text-slate-300">
                  {item.rationale}
                </p>

                {item.officialResources && item.officialResources.length > 0 && (
                  <div className="mt-2.5 space-y-2 rounded-xl border border-slate-800 bg-navy-900/75 p-3.5">
                    <p className="text-xs font-semibold text-cyan-200">
                      {t.recovery.officialChannelsHeading}
                    </p>
                    <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {item.officialResources.map((res) => (
                        <li
                          key={res.url}
                          className="rounded-lg border border-slate-800/80 bg-navy-950/70 p-2.5 text-xs"
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <a
                              href={res.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-semibold text-cyan-300 underline-offset-2 hover:text-cyan-200 hover:underline"
                            >
                              <span>{res.label}</span>
                              <ExternalLink
                                className="h-3 w-3 shrink-0"
                                aria-hidden="true"
                              />
                            </a>
                            {res.helpline && (
                              <span className="rounded-md border border-rose-400/45 bg-rose-950/60 px-2 py-0.5 text-[10px] font-bold text-rose-100">
                                {t.recovery.helplinePrefix} {res.helpline}
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-[11px] leading-snug text-slate-300">
                            {res.region} — {res.note}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
