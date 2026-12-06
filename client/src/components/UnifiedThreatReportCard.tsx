import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Eye,
  Image as ImageIcon,
  Info,
  Link2,
  Radar,
  ShieldAlert,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react';
import {
  getLocalizedUserSituations,
  type AnalysisStatus,
  type EvidenceSeverity,
  type ThreatSeverity,
  type UnifiedThreatReport,
} from '@cyberrakshak/shared';
import { useLanguage } from '../context/languageStore';
import { RecoveryActionsList } from './RecoveryActionsList';

interface UnifiedThreatReportCardProps {
  report: UnifiedThreatReport;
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

export function UnifiedThreatReportCard({
  report,
}: UnifiedThreatReportCardProps) {
  const { language, t } = useLanguage();
  const riskStyle = RISK_STYLE[report.riskLevel];
  const RiskIcon = riskStyle.icon;
  const riskLabel = t.report.riskLabels[report.riskLevel];
  const statusStyle = STATUS_STYLE[report.analysisStatus];
  const StatusIcon = statusStyle.icon;
  const statusLabel = t.report.statusLabels[report.analysisStatus];
  const localizedSituations = getLocalizedUserSituations(language);
  const situationLabel =
    localizedSituations.find((s) => s.id === report.userContext.situation)
      ?.label ?? report.userContext.situation.replace(/_/g, ' ');
  const isEmergencyExposure =
    report.userContext.situation === 'transferred_money' ||
    report.userContext.situation === 'shared_credentials';

  const locale =
    language === 'hi' ? 'hi-IN' : language === 'bn' ? 'bn-IN' : undefined;

  return (
    <article
      aria-labelledby="unified-report-heading"
      className="animate-cr-enter space-y-6 rounded-2xl border border-cyan-500/25 bg-navy-900/90 p-5 shadow-2xl shadow-black/40 sm:p-6"
    >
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

      {/* Understand */}
      <section aria-labelledby="understand-heading" className="space-y-2.5">
        <div className="flex items-center gap-2 text-cyan-300">
          <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
          <h4
            id="understand-heading"
            className="text-xs font-semibold tracking-wider uppercase"
          >
            {t.report.understandHeading}
          </h4>
        </div>
        <p className="text-sm leading-relaxed text-slate-200">{report.summary}</p>
      </section>

      {/* Verified Objective Facts (Distinct from Suspicious Indicators) */}
      {report.verifiedFacts.length > 0 && (
        <section
          aria-labelledby="verified-facts-heading"
          className="space-y-2.5 rounded-xl border border-emerald-500/25 bg-emerald-950/15 p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-emerald-300">
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <h4
                id="verified-facts-heading"
                className="text-xs font-semibold tracking-wider uppercase"
              >
                {t.report.verifiedFactsHeading}
              </h4>
            </div>
            <span className="text-[11px] text-emerald-200/80">
              {t.report.verifiedFactsSubtitle}
            </span>
          </div>
          <ul className="space-y-1.5 text-xs text-slate-200">
            {report.verifiedFacts.map((fact) => (
              <li key={fact.id} className="flex items-start gap-2">
                <CheckCircle2
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-300"
                  aria-hidden="true"
                />
                <span className="break-words">{fact.statement}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Detect — Suspicious Indicators & AI Observations */}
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
          {report.evidence.map((item) => {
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

      {/* URL Findings (rendered strictly as non-clickable text) */}
      {report.urlFindings && (
        <section
          aria-labelledby="url-findings-heading"
          className="space-y-3 rounded-xl border border-slate-800/90 bg-navy-950/70 p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-cyan-300">
              <Link2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <h4
                id="url-findings-heading"
                className="text-xs font-semibold tracking-wider uppercase"
              >
                {t.report.urlFindingsHeading}
              </h4>
            </div>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                report.urlFindings.isHttps
                  ? 'border-cyan-500/30 bg-cyan-950/40 text-cyan-200'
                  : 'border-amber-500/35 bg-amber-950/40 text-amber-200'
              }`}
            >
              {report.urlFindings.isHttps
                ? t.report.httpsNote
                : t.report.nonHttpsNote(report.urlFindings.scheme)}
            </span>
          </div>

          <div className="rounded-lg border border-slate-800 bg-navy-900/80 p-3">
            <p className="text-[11px] text-slate-400">
              {t.report.inspectedUrlLabel}
            </p>
            <code className="mt-1 block break-all font-mono text-xs text-amber-200 select-all">
              {report.urlFindings.rawUrl}
            </code>
          </div>

          <dl className="grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-3">
            <div className="rounded-lg border border-slate-800 bg-navy-900/60 p-2.5">
              <dt className="text-slate-400">{t.report.registrableDomain}</dt>
              <dd className="mt-0.5 font-mono break-all text-slate-100">
                {report.urlFindings.registrableDomain ?? t.report.notAvailable}
              </dd>
            </div>
            <div className="rounded-lg border border-slate-800 bg-navy-900/60 p-2.5">
              <dt className="text-slate-400">{t.report.publicSuffix}</dt>
              <dd className="mt-0.5 font-mono break-all text-slate-100">
                {report.urlFindings.publicSuffix ?? t.report.notAvailable}
              </dd>
            </div>
            <div className="rounded-lg border border-slate-800 bg-navy-900/60 p-2.5">
              <dt className="text-slate-400">{t.report.subdomain}</dt>
              <dd className="mt-0.5 font-mono break-all text-slate-100">
                {report.urlFindings.subdomain || t.report.noneLabel}
              </dd>
            </div>
          </dl>
        </section>
      )}

      {/* Screenshot Findings */}
      {report.imageFindings && (
        <section
          aria-labelledby="image-findings-heading"
          className="space-y-3 rounded-xl border border-slate-800/90 bg-navy-950/70 p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-cyan-300">
              <ImageIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <h4
                id="image-findings-heading"
                className="text-xs font-semibold tracking-wider uppercase"
              >
                {t.report.imageFindingsHeading}
              </h4>
            </div>
            <span className="rounded-full border border-slate-700 bg-navy-900 px-2.5 py-0.5 text-[11px] text-slate-300">
              {report.imageFindings.width}×{report.imageFindings.height} •{' '}
              {Math.max(1, Math.round(report.imageFindings.sizeBytes / 1024))} KB •{' '}
              {report.imageFindings.metadataStripped
                ? t.report.metadataStripped
                : t.report.metadataIntact}
            </span>
          </div>

          {!report.imageFindings.available ? (
            <p className="rounded-lg border border-amber-500/30 bg-amber-950/30 p-3 text-xs text-amber-100">
              {report.imageFindings.notes ?? t.report.imageUnavailableFallback}
            </p>
          ) : (
            <div className="space-y-3 text-xs">
              {report.imageFindings.visibleContentSummary && (
                <div className="rounded-lg border border-slate-800 bg-navy-900/70 p-3">
                  <p className="font-semibold text-slate-300">
                    {t.report.visibleSummaryLabel}
                  </p>
                  <p className="mt-1 leading-relaxed text-slate-200">
                    {report.imageFindings.visibleContentSummary}
                  </p>
                </div>
              )}

              {report.imageFindings.suspiciousRequests.length > 0 && (
                <div>
                  <p className="font-semibold text-slate-300">
                    {t.report.suspiciousRequestsLabel}
                  </p>
                  <ul className="mt-1 list-disc space-y-1 pl-5 text-slate-300">
                    {report.imageFindings.suspiciousRequests.map((req, i) => (
                      <li key={i}>{req}</li>
                    ))}
                  </ul>
                </div>
              )}

              {report.imageFindings.paymentDemands.length > 0 && (
                <div>
                  <p className="font-semibold text-rose-200">
                    {t.report.paymentDemandsLabel}
                  </p>
                  <ul className="mt-1 list-disc space-y-1 pl-5 text-rose-100">
                    {report.imageFindings.paymentDemands.map((demand, i) => (
                      <li key={i}>{demand}</li>
                    ))}
                  </ul>
                </div>
              )}

              {report.imageFindings.visibleUrls.length > 0 && (
                <div>
                  <p className="font-semibold text-amber-200">
                    {t.report.visibleUrlsLabel}
                  </p>
                  <ul className="mt-1 space-y-1">
                    {report.imageFindings.visibleUrls.map((visibleUrl, i) => (
                      <li key={i}>
                        <code className="block break-all rounded border border-slate-800 bg-navy-900 px-2.5 py-1 font-mono text-amber-200 select-all">
                          {visibleUrl}
                        </code>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {report.imageFindings.unreadableOrMissing.length > 0 && (
                <div>
                  <p className="font-semibold text-slate-300">
                    {t.report.unreadableDetailsLabel}
                  </p>
                  <ul className="mt-1 list-disc space-y-1 pl-5 text-slate-400">
                    {report.imageFindings.unreadableOrMissing.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </section>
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
