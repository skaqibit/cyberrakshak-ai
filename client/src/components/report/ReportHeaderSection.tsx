import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Info,
  ShieldAlert,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react';
import type {
  AnalysisStatus,
  ThreatSeverity,
  UnifiedThreatReport,
} from '@cyberrakshak/shared';
import type { UiTranslations } from '../../i18n/types';

interface ReportHeaderSectionProps {
  report: UnifiedThreatReport;
  t: UiTranslations;
}

const RISK_STYLE: Record<
  ThreatSeverity,
  { badgeClass: string; icon: LucideIcon }
> = {
  low: {
    badgeClass: 'border-emerald-400/40 bg-emerald-950/60 text-emerald-200',
    icon: ShieldCheck,
  },
  moderate: {
    badgeClass: 'border-amber-400/40 bg-amber-950/60 text-amber-200',
    icon: Info,
  },
  high: {
    badgeClass: 'border-orange-400/40 bg-orange-950/60 text-orange-200',
    icon: AlertTriangle,
  },
  critical: {
    badgeClass: 'border-rose-400/40 bg-rose-950/60 text-rose-200',
    icon: AlertOctagon,
  },
};

const STATUS_STYLE: Record<
  AnalysisStatus,
  { badgeClass: string; icon: LucideIcon }
> = {
  complete: {
    badgeClass: 'border-emerald-500/35 bg-emerald-950/40 text-emerald-200',
    icon: CheckCircle2,
  },
  partial: {
    badgeClass: 'border-amber-500/35 bg-amber-950/40 text-amber-200',
    icon: AlertTriangle,
  },
  failed: {
    badgeClass: 'border-rose-500/35 bg-rose-950/40 text-rose-200',
    icon: AlertOctagon,
  },
};

/**
 * Renders the exposure-priority alert (when applicable), report headline/badges,
 * qualitative evidence triage summary box, and uncertainty/conflict notes.
 */
export function ReportHeaderSection({ report, t }: ReportHeaderSectionProps) {
  const riskStyle = RISK_STYLE[report.riskLevel];
  const RiskIcon = riskStyle.icon;
  const riskLabel = t.report.riskLabels[report.riskLevel];
  const statusStyle = STATUS_STYLE[report.analysisStatus];
  const StatusIcon = statusStyle.icon;
  const statusLabel = t.report.statusLabels[report.analysisStatus];
  const isEmergencyExposure =
    report.userContext.situation === 'transferred_money' ||
    report.userContext.situation === 'shared_credentials';

  return (
    <>
      {isEmergencyExposure && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-rose-400/45 bg-rose-950/45 p-4 text-xs text-rose-100"
        >
          <ShieldAlert
            className="mt-0.5 h-5 w-5 shrink-0 text-rose-300"
            aria-hidden="true"
          />
          <div className="space-y-1">
            <p className="text-sm font-semibold text-rose-100">
              {report.userContext.situation === 'transferred_money'
                ? t.report.emergencyFinancialTitle
                : t.report.emergencyCredentialTitle}
            </p>
            <p className="leading-relaxed text-rose-100/90">
              {report.userContext.situation === 'transferred_money'
                ? t.report.emergencyFinancialBody
                : t.report.emergencyCredentialBody}
            </p>
          </div>
        </div>
      )}

      {/* Report Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800/90 pb-5">
        <div className="min-w-0 flex-1 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${riskStyle.badgeClass}`}
            >
              <RiskIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{riskLabel}</span>
            </span>

            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${statusStyle.badgeClass}`}
            >
              <StatusIcon className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>{statusLabel}</span>
            </span>

            <span className="rounded-full border border-slate-700 bg-navy-950 px-2.5 py-0.5 text-[11px] text-slate-300 uppercase">
              {t.report.scamCategoryLabels[report.scamCategory]}
            </span>

            <span className="rounded-full border border-cyan-500/25 bg-cyan-950/40 px-2.5 py-0.5 text-[11px] text-cyan-200">
              {t.report.urgencyLabels[report.urgency]}
            </span>
          </div>

          <h3
            id="unified-report-heading"
            className="text-lg font-semibold break-words text-slate-50 sm:text-xl"
          >
            {report.headline}
          </h3>

          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span>{t.report.inputsAnalyzed}</span>
            {report.inputTypes.map((type) => (
              <span
                key={type}
                className="rounded border border-slate-700 bg-navy-950 px-2 py-0.5 text-[11px] text-slate-200 uppercase"
              >
                {t.report.inputChannelLabels[type]}
              </span>
            ))}
            <span>
              {t.report.sourcePrefix} {t.report.sourceLabels[report.analysisSource]}
            </span>
          </div>
        </div>

        <div className="w-full rounded-xl border border-slate-800 bg-navy-950/85 p-3.5 sm:max-w-xs">
          <div className="flex items-center justify-between gap-3 text-xs text-slate-400">
            <span>{t.report.evidenceTriage}</span>
            <span className="font-semibold text-cyan-300">
              {report.evidence.length}{' '}
              {report.evidence.length === 1
                ? t.report.findingSingular
                : t.report.findingPlural}
            </span>
          </div>
          <p className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-100">
            <RiskIcon className="h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />
            <span>{riskLabel}</span>
          </p>
          <p className="mt-1 text-[11px] leading-snug text-slate-400">
            {report.riskLevel === 'low'
              ? t.report.lowRiskDisclaimer
              : t.report.probabilityDisclaimer}
          </p>
        </div>
      </div>

      {/* Uncertainty / Conflicts Notice */}
      {report.uncertaintyNotes.length > 0 && (
        <div
          role="note"
          className="space-y-1.5 rounded-xl border border-amber-400/35 bg-amber-950/30 p-4 text-xs text-amber-100"
        >
          <div className="flex items-center gap-2 font-semibold text-amber-200">
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t.report.uncertaintyHeading}</span>
          </div>
          <ul className="list-disc space-y-1 pl-5 text-amber-100/90">
            {report.uncertaintyNotes.map((note, idx) => (
              <li key={idx}>{note}</li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
