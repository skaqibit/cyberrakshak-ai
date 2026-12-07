import {
  AlertOctagon,
  AlertTriangle,
  Info,
  Radar,
  ShieldAlert,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react';
import type { EvidenceSeverity, UnifiedEvidenceItem } from '@cyberrakshak/shared';
import type { UiTranslations } from '../../i18n/types';

interface EvidenceGridSectionProps {
  evidence: readonly UnifiedEvidenceItem[];
  t: UiTranslations;
}

const EVIDENCE_SEVERITY_STYLE: Record<
  EvidenceSeverity,
  { badgeClass: string; icon: LucideIcon }
> = {
  info: {
    badgeClass: 'border-slate-700 bg-navy-900 text-slate-300',
    icon: Info,
  },
  low: {
    badgeClass: 'border-emerald-500/30 bg-emerald-950/40 text-emerald-300',
    icon: ShieldCheck,
  },
  moderate: {
    badgeClass: 'border-amber-500/30 bg-amber-950/40 text-amber-300',
    icon: AlertTriangle,
  },
  high: {
    badgeClass: 'border-orange-500/30 bg-orange-950/40 text-orange-300',
    icon: ShieldAlert,
  },
  critical: {
    badgeClass: 'border-rose-500/35 bg-rose-950/50 text-rose-200',
    icon: AlertOctagon,
  },
};

/**
 * Displays deduplicated deterministic rule findings and AI observations with provenance tags.
 */
export function EvidenceGridSection({ evidence, t }: EvidenceGridSectionProps) {
  return (
    <section aria-labelledby="detect-heading" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-cyan-300">
          <Radar className="h-4 w-4 shrink-0" aria-hidden="true" />
          <h4
            id="detect-heading"
            className="text-xs font-semibold tracking-wider uppercase"
          >
            {t.report.detectHeading}
          </h4>
        </div>
        <span className="text-[11px] text-slate-400">
          {t.report.detectSubtitle}
        </span>
      </div>

      <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {evidence.map((item) => {
          const sevStyle = EVIDENCE_SEVERITY_STYLE[item.severity];
          const SevIcon = sevStyle.icon;
          return (
            <li
              key={item.id}
              className="rounded-xl border border-slate-800/90 bg-navy-950/75 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded border border-cyan-500/30 bg-cyan-950/40 px-2 py-0.5 text-[10px] font-semibold text-cyan-200 uppercase">
                  {t.report.originLabels[item.origin]}
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded border border-slate-700 bg-navy-900 px-2 py-0.5 text-[10px] text-slate-300">
                    {item.sourceType === 'deterministic_rule'
                      ? t.report.deterministicTag
                      : t.report.aiObservationTag}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[10px] font-medium uppercase ${sevStyle.badgeClass}`}
                  >
                    <SevIcon className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>{t.report.evidenceSeverityLabels[item.severity]}</span>
                  </span>
                </div>
              </div>
              <p className="mt-2 text-sm font-semibold text-slate-100">
                {item.title}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                {item.detail}
              </p>
              {item.aiExtractedDisclaimer && (
                <p className="mt-2 text-[11px] text-amber-200/80">
                  {item.aiExtractedDisclaimer}
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
