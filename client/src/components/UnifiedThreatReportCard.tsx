import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Eye,
  Image as ImageIcon,
  Info,
  Link2,
  Radar,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import type {
  AnalysisSource,
  AnalysisStatus,
  EvidenceOrigin,
  EvidenceSeverity,
  RecommendedActionPriority,
  ThreatSeverity,
  UnifiedThreatReport,
  UrgencyLevel,
} from '@cyberrakshak/shared';

interface UnifiedThreatReportCardProps {
  report: UnifiedThreatReport;
}

const RISK_META: Record<
  ThreatSeverity,
  { label: string; badgeClass: string }
> = {
  low: {
    label: 'Low Risk Category',
    badgeClass: 'border-emerald-400/40 bg-emerald-950/60 text-emerald-200',
  },
  moderate: {
    label: 'Moderate Risk Category',
    badgeClass: 'border-amber-400/40 bg-amber-950/60 text-amber-200',
  },
  high: {
    label: 'High Risk Category',
    badgeClass: 'border-orange-400/40 bg-orange-950/60 text-orange-200',
  },
  critical: {
    label: 'Critical Risk Category',
    badgeClass: 'border-rose-400/40 bg-rose-950/60 text-rose-200',
  },
};

const STATUS_META: Record<
  AnalysisStatus,
  { label: string; badgeClass: string }
> = {
  complete: {
    label: 'Complete Analysis',
    badgeClass: 'border-emerald-500/35 bg-emerald-950/40 text-emerald-200',
  },
  partial: {
    label: 'Partial Analysis (Fallback)',
    badgeClass: 'border-amber-500/35 bg-amber-950/40 text-amber-200',
  },
  failed: {
    label: 'Analysis Incomplete',
    badgeClass: 'border-rose-500/35 bg-rose-950/40 text-rose-200',
  },
};

const SOURCE_LABELS: Record<AnalysisSource, string> = {
  gemini_multimodal: 'Gemini Multimodal AI',
  gemini_and_local_rules: 'Gemini AI + Deterministic Rules',
  local_rules_fallback: 'Local Deterministic Rules (Fallback)',
};

const ORIGIN_LABELS: Record<EvidenceOrigin, string> = {
  text: 'Text',
  screenshot: 'Screenshot (AI-extracted)',
  url: 'URL Structure',
  local_rule: 'Local Rule',
};

const EVIDENCE_SEVERITY_STYLE: Record<EvidenceSeverity, string> = {
  info: 'border-slate-700 bg-navy-900 text-slate-300',
  low: 'border-emerald-500/30 bg-emerald-950/40 text-emerald-300',
  moderate: 'border-amber-500/30 bg-amber-950/40 text-amber-300',
  high: 'border-orange-500/30 bg-orange-950/40 text-orange-300',
  critical: 'border-rose-500/35 bg-rose-950/50 text-rose-200',
};

const ACTION_PRIORITY_STYLE: Record<RecommendedActionPriority, string> = {
  immediate: 'border-rose-400/45 bg-rose-950/50 text-rose-200',
  urgent: 'border-orange-400/45 bg-orange-950/45 text-orange-200',
  recommended: 'border-cyan-400/35 bg-cyan-950/40 text-cyan-200',
  preventive: 'border-slate-700 bg-navy-950/70 text-slate-300',
};

const URGENCY_LABELS: Record<UrgencyLevel, string> = {
  low: 'Low urgency',
  moderate: 'Moderate urgency',
  high: 'High urgency',
  immediate: 'Immediate action needed',
};

export function UnifiedThreatReportCard({
  report,
}: UnifiedThreatReportCardProps) {
  const riskMeta = RISK_META[report.riskLevel];
  const statusMeta = STATUS_META[report.analysisStatus];
  const isEmergencyExposure =
    report.userContext.situation === 'transferred_money' ||
    report.userContext.situation === 'shared_credentials';

  return (
    <article
      aria-labelledby="unified-report-heading"
      className="space-y-6 rounded-2xl border border-cyan-500/25 bg-navy-900/90 p-6 shadow-2xl shadow-black/40"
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
                ? 'Immediate Financial Recovery Priority (Golden Hour)'
                : 'Immediate Credential Containment Priority'}
            </p>
            <p className="leading-relaxed text-rose-100/90">
              {report.userContext.situation === 'transferred_money'
                ? 'Deterministic recovery steps are prioritized below: call India National Cyber Crime Helpline 1930, contact your bank/payment app via its official app or card-back helpline, and file at cybercrime.gov.in immediately.'
                : 'Deterministic recovery steps are prioritized below: change compromised passwords/PINs from an official app, revoke active sessions, enable MFA, and alert your bank if financial credentials or OTPs were shared.'}
            </p>
          </div>
        </div>
      )}
      {/* Report Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800/90 pb-5">
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${riskMeta.badgeClass}`}
            >
              {report.riskLevel === 'low' ? (
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <AlertOctagon className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{riskMeta.label}</span>
            </span>

            <span
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${statusMeta.badgeClass}`}
            >
              {statusMeta.label}
            </span>

            <span className="rounded-full border border-slate-700 bg-navy-950 px-2.5 py-0.5 text-[11px] text-slate-300 uppercase">
              {report.scamCategory.replace(/_/g, ' ')}
            </span>

            <span className="rounded-full border border-cyan-500/25 bg-cyan-950/40 px-2.5 py-0.5 text-[11px] text-cyan-200">
              {URGENCY_LABELS[report.urgency]}
            </span>
          </div>

          <h3
            id="unified-report-heading"
            className="text-lg font-semibold text-slate-50 sm:text-xl"
          >
            {report.headline}
          </h3>

          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span>Inputs analyzed:</span>
            {report.inputTypes.map((type) => (
              <span
                key={type}
                className="rounded border border-slate-700 bg-navy-950 px-2 py-0.5 text-[11px] text-slate-200 uppercase"
              >
                {type}
              </span>
            ))}
            <span>• Source: {SOURCE_LABELS[report.analysisSource]}</span>
          </div>
        </div>

        <div className="max-w-xs rounded-xl border border-slate-800 bg-navy-950/85 p-3.5">
          <div className="flex items-center justify-between gap-3 text-xs text-slate-400">
            <span>Evidence Triage</span>
            <span className="font-semibold text-cyan-300">
              {report.evidence.length}{' '}
              {report.evidence.length === 1 ? 'finding' : 'findings'}
            </span>
          </div>
          <p className="mt-1.5 text-sm font-semibold text-slate-100">
            {riskMeta.label}
          </p>
          <p className="mt-1 text-[11px] leading-snug text-slate-400">
            Evidence-based classification — not a calibrated probability of
            fraud.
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
            <span>Uncertainty &amp; Conflicting Signal Notes</span>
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
          <Eye className="h-4 w-4" aria-hidden="true" />
          <h4
            id="understand-heading"
            className="text-xs font-semibold tracking-wider uppercase"
          >
            Understand — Plain-Language Assessment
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
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <h4
                id="verified-facts-heading"
                className="text-xs font-semibold tracking-wider uppercase"
              >
                Verified Facts — Objective Observations
              </h4>
            </div>
            <span className="text-[11px] text-emerald-200/80">
              Deterministic metadata &amp; syntax only (not guesses)
            </span>
          </div>
          <ul className="space-y-1.5 text-xs text-slate-200">
            {report.verifiedFacts.map((fact) => (
              <li key={fact.id} className="flex items-start gap-2">
                <CheckCircle2
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-300"
                  aria-hidden="true"
                />
                <span>{fact.statement}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Detect — Suspicious Indicators & AI Observations */}
      <section aria-labelledby="detect-heading" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-cyan-300">
            <Radar className="h-4 w-4" aria-hidden="true" />
            <h4
              id="detect-heading"
              className="text-xs font-semibold tracking-wider uppercase"
            >
              Detect — Suspicious Indicators &amp; AI Observations
            </h4>
          </div>
          <span className="text-[11px] text-slate-400">
            Contextual risk cues — not conclusive proof of fraud
          </span>
        </div>

        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {report.evidence.map((item) => (
            <li
              key={item.id}
              className="rounded-xl border border-slate-800/90 bg-navy-950/75 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded border border-cyan-500/30 bg-cyan-950/40 px-2 py-0.5 text-[10px] font-semibold text-cyan-200 uppercase">
                  {ORIGIN_LABELS[item.origin]}
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="rounded border border-slate-700 bg-navy-900 px-2 py-0.5 text-[10px] text-slate-300">
                    {item.sourceType === 'deterministic_rule'
                      ? 'Deterministic'
                      : 'AI Observation'}
                  </span>
                  <span
                    className={`rounded border px-2 py-0.5 text-[10px] font-medium uppercase ${EVIDENCE_SEVERITY_STYLE[item.severity]}`}
                  >
                    {item.severity}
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
          ))}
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
              <Link2 className="h-4 w-4" aria-hidden="true" />
              <h4
                id="url-findings-heading"
                className="text-xs font-semibold tracking-wider uppercase"
              >
                URL Structure Findings (Non-Clickable, Offline Inspection)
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
                ? 'HTTPS (encryption only, not proof of trust)'
                : `${report.urlFindings.scheme ?? 'Non-HTTPS'} (unencrypted/unsafe)`}
            </span>
          </div>

          <div className="rounded-lg border border-slate-800 bg-navy-900/80 p-3">
            <p className="text-[11px] text-slate-400">Inspected URL (static text):</p>
            <code className="mt-1 block break-all font-mono text-xs text-amber-200 select-all">
              {report.urlFindings.rawUrl}
            </code>
          </div>

          <dl className="grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-3">
            <div className="rounded-lg border border-slate-800 bg-navy-900/60 p-2.5">
              <dt className="text-slate-400">Registrable Domain</dt>
              <dd className="mt-0.5 font-mono text-slate-100">
                {report.urlFindings.registrableDomain ?? 'N/A'}
              </dd>
            </div>
            <div className="rounded-lg border border-slate-800 bg-navy-900/60 p-2.5">
              <dt className="text-slate-400">Public Suffix</dt>
              <dd className="mt-0.5 font-mono text-slate-100">
                {report.urlFindings.publicSuffix ?? 'N/A'}
              </dd>
            </div>
            <div className="rounded-lg border border-slate-800 bg-navy-900/60 p-2.5">
              <dt className="text-slate-400">Subdomain</dt>
              <dd className="mt-0.5 font-mono text-slate-100">
                {report.urlFindings.subdomain || 'None'}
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
              <ImageIcon className="h-4 w-4" aria-hidden="true" />
              <h4
                id="image-findings-heading"
                className="text-xs font-semibold tracking-wider uppercase"
              >
                Screenshot Findings (AI-Extracted — Verify Manually)
              </h4>
            </div>
            <span className="rounded-full border border-slate-700 bg-navy-900 px-2.5 py-0.5 text-[11px] text-slate-300">
              {report.imageFindings.width}×{report.imageFindings.height} •{' '}
              {Math.max(1, Math.round(report.imageFindings.sizeBytes / 1024))} KB •{' '}
              {report.imageFindings.metadataStripped
                ? 'EXIF/Metadata stripped'
                : 'Metadata intact'}
            </span>
          </div>

          {!report.imageFindings.available ? (
            <p className="rounded-lg border border-amber-500/30 bg-amber-950/30 p-3 text-xs text-amber-100">
              {report.imageFindings.notes ??
                'Screenshot visual intelligence is currently unavailable.'}
            </p>
          ) : (
            <div className="space-y-3 text-xs">
              {report.imageFindings.visibleContentSummary && (
                <div className="rounded-lg border border-slate-800 bg-navy-900/70 p-3">
                  <p className="font-semibold text-slate-300">
                    Visible Content Summary (AI-Extracted)
                  </p>
                  <p className="mt-1 leading-relaxed text-slate-200">
                    {report.imageFindings.visibleContentSummary}
                  </p>
                </div>
              )}

              {report.imageFindings.suspiciousRequests.length > 0 && (
                <div>
                  <p className="font-semibold text-slate-300">
                    Suspicious Requests Seen in Image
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
                    Payment / Financial Demands Observed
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
                    Visible URLs Extracted (Non-Clickable Text)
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
                    Unreadable or Missing Screenshot Details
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
            <ShieldAlert className="h-4 w-4" aria-hidden="true" />
            <h4
              id="protect-heading"
              className="text-xs font-semibold tracking-wider uppercase"
            >
              Protect — Context-Aware Recovery Actions
            </h4>
          </div>
          <span className="text-[11px] text-slate-400">
            Tailored for:{' '}
            <strong className="text-slate-200">
              {report.userContext.situation.replace(/_/g, ' ')}
            </strong>
          </span>
        </div>

        <ul className="space-y-2.5">
          {report.recommendedActions.map((item, index) => (
            <li
              key={`${item.action}-${index}`}
              className="flex items-start gap-3 rounded-xl border border-slate-800/90 bg-navy-950/75 p-4"
            >
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300"
                aria-hidden="true"
              />
              <div className="flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${ACTION_PRIORITY_STYLE[item.priority]}`}
                  >
                    {item.priority}
                  </span>
                  <span className="text-[10px] font-medium text-slate-400 uppercase">
                    {item.category.replace('_', ' ')}
                  </span>
                  <span className="rounded border border-slate-700 bg-navy-900 px-2 py-0.5 text-[10px] text-slate-300">
                    {item.source === 'deterministic_recovery_engine'
                      ? 'Deterministic Guidance'
                      : 'AI Suggestion'}
                  </span>
                </div>
                <p className="text-sm font-medium text-slate-100">
                  {item.action}
                </p>
                <p className="text-xs leading-relaxed text-slate-400">
                  {item.rationale}
                </p>

                {item.officialResources && item.officialResources.length > 0 && (
                  <div className="mt-2 space-y-1.5 rounded-lg border border-slate-800 bg-navy-900/70 p-3">
                    <p className="text-[11px] font-semibold text-cyan-200">
                      Maintained Official Reporting Portals:
                    </p>
                    <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                      {item.officialResources.map((res) => (
                        <li key={res.url} className="text-xs">
                          <div className="flex flex-wrap items-center gap-2">
                            <a
                              href={res.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-medium text-cyan-300 underline-offset-2 hover:text-cyan-200 hover:underline"
                            >
                              <span>{res.label}</span>
                              <ExternalLink
                                className="h-3 w-3"
                                aria-hidden="true"
                              />
                            </a>
                            {res.helpline && (
                              <span className="rounded border border-rose-400/40 bg-rose-950/50 px-1.5 py-0.5 text-[10px] font-semibold text-rose-200">
                                Helpline: {res.helpline}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-400">
                            {res.region} — {res.note}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Limitations & Telemetry */}
      <div className="space-y-2 rounded-xl border border-slate-800 bg-navy-950/90 px-4 py-3 text-xs text-slate-400">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-medium text-slate-300">
            <Info className="h-4 w-4 text-cyan-300" aria-hidden="true" />
            <span>Analysis Limitations &amp; Transparency</span>
          </div>
          <span className="text-[11px] text-slate-500">
            Model: {report.model} • {new Date(report.analyzedAt).toLocaleTimeString()}
          </span>
        </div>
        <ul className="list-disc space-y-1 pl-5 text-[11px] text-slate-400">
          {report.limitations.map((limitation, idx) => (
            <li key={idx}>{limitation}</li>
          ))}
        </ul>
      </div>
    </article>
  );
}
