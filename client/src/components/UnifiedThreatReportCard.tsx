import { Info, ShieldAlert } from 'lucide-react';
import {
  getLocalizedUserSituations,
  type UnifiedThreatReport,
} from '@cyberrakshak/shared';
import { useLanguage } from '../context/languageStore';
import { RecoveryActionsList } from './RecoveryActionsList';
import { EvidenceGridSection } from './report/EvidenceGridSection';
import { ImageFindingsSection } from './report/ImageFindingsSection';
import { ReportHeaderSection } from './report/ReportHeaderSection';
import { UrlFindingsSection } from './report/UrlFindingsSection';
import { VerifiedFactsSection } from './report/VerifiedFactsSection';

export interface UnifiedThreatReportCardProps {
  /** Unified evidence-based threat assessment returned by /api/analyze/multimodal. */
  report: UnifiedThreatReport;
}

/**
 * Renders the unified Detect / Understand / Protect assessment card while keeping
 * inspected URLs non-clickable and separating objective facts from AI observations.
 */
export function UnifiedThreatReportCard({
  report,
}: UnifiedThreatReportCardProps) {
  const { language, t } = useLanguage();
  const localizedSituations = getLocalizedUserSituations(language);
  const situationLabel =
    localizedSituations.find((s) => s.id === report.userContext.situation)
      ?.label ?? report.userContext.situation.replace(/_/g, ' ');

  const locale =
    language === 'hi' ? 'hi-IN' : language === 'bn' ? 'bn-IN' : undefined;

  return (
    <article
      aria-labelledby="unified-report-heading"
      className="animate-cr-enter space-y-6 rounded-2xl border border-cyan-500/25 bg-navy-900/90 p-5 shadow-2xl shadow-black/40 sm:p-6"
    >
      <ReportHeaderSection report={report} t={t} />

      <VerifiedFactsSection
        summary={report.summary}
        verifiedFacts={report.verifiedFacts}
        t={t}
      />

      <EvidenceGridSection evidence={report.evidence} t={t} />

      {report.urlFindings && (
        <UrlFindingsSection urlFindings={report.urlFindings} t={t} />
      )}

      {report.imageFindings && (
        <ImageFindingsSection imageFindings={report.imageFindings} t={t} />
      )}

      {/* Protect — Prioritized Actions */}
      <section aria-labelledby="protect-heading" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-cyan-300">
            <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
            <h4
              id="protect-heading"
              className="text-xs font-semibold tracking-wider uppercase"
            >
              {t.report.protectHeading}
            </h4>
          </div>
          <span className="text-[11px] text-slate-400">
            {t.report.tailoredFor}{' '}
            <strong className="text-slate-200">{situationLabel}</strong>
          </span>
        </div>

        <RecoveryActionsList actions={report.recommendedActions} />
      </section>

      {/* Limitations & Telemetry */}
      <div className="space-y-2 rounded-xl border border-slate-800 bg-navy-950/90 px-4 py-3 text-xs text-slate-300">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-medium text-slate-200">
            <Info className="h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />
            <span>{t.report.limitationsHeading}</span>
          </div>
          <span className="text-[11px] text-slate-400">
            {t.report.modelLabel} {report.model} •{' '}
            {new Date(report.analyzedAt).toLocaleTimeString(locale)}
          </span>
        </div>
        <ul className="list-disc space-y-1 pl-5 text-[11px] leading-relaxed text-slate-400">
          {report.limitations.map((limitation, idx) => (
            <li key={idx}>{limitation}</li>
          ))}
        </ul>
      </div>
    </article>
  );
}
