import { CheckCircle2, Eye, ShieldCheck } from 'lucide-react';
import type { VerifiedFact } from '@cyberrakshak/shared';
import type { UiTranslations } from '../../i18n/types';

interface VerifiedFactsSectionProps {
  summary: string;
  verifiedFacts: readonly VerifiedFact[];
  t: UiTranslations;
}

/**
 * Renders the plain-language assessment summary and deterministic objective facts
 * cleanly separated from suspicious cues.
 */
export function VerifiedFactsSection({
  summary,
  verifiedFacts,
  t,
}: VerifiedFactsSectionProps) {
  return (
    <>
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
        <p className="text-sm leading-relaxed text-slate-200">{summary}</p>
      </section>

      {/* Verified Objective Facts (Distinct from Suspicious Indicators) */}
      {verifiedFacts.length > 0 && (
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
            {verifiedFacts.map((fact) => (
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
    </>
  );
}
