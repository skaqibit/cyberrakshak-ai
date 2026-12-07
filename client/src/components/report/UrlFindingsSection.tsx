import { Link2 } from 'lucide-react';
import type { UrlFindings } from '@cyberrakshak/shared';
import type { UiTranslations } from '../../i18n/types';

interface UrlFindingsSectionProps {
  urlFindings: UrlFindings;
  t: UiTranslations;
}

/**
 * Renders offline URL syntax/domain findings strictly as non-clickable static text.
 */
export function UrlFindingsSection({ urlFindings, t }: UrlFindingsSectionProps) {
  return (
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
            urlFindings.isHttps
              ? 'border-cyan-500/30 bg-cyan-950/40 text-cyan-200'
              : 'border-amber-500/35 bg-amber-950/40 text-amber-200'
          }`}
        >
          {urlFindings.isHttps
            ? t.report.httpsNote
            : t.report.nonHttpsNote(urlFindings.scheme)}
        </span>
      </div>

      <div className="rounded-lg border border-slate-800 bg-navy-900/80 p-3">
        <p className="text-[11px] text-slate-400">
          {t.report.inspectedUrlLabel}
        </p>
        <code className="mt-1 block break-all font-mono text-xs text-amber-200 select-all">
          {urlFindings.rawUrl}
        </code>
      </div>

      <dl className="grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-3">
        <div className="rounded-lg border border-slate-800 bg-navy-900/60 p-2.5">
          <dt className="text-slate-400">{t.report.registrableDomain}</dt>
          <dd className="mt-0.5 font-mono break-all text-slate-100">
            {urlFindings.registrableDomain ?? t.report.notAvailable}
          </dd>
        </div>
        <div className="rounded-lg border border-slate-800 bg-navy-900/60 p-2.5">
          <dt className="text-slate-400">{t.report.publicSuffix}</dt>
          <dd className="mt-0.5 font-mono break-all text-slate-100">
            {urlFindings.publicSuffix ?? t.report.notAvailable}
          </dd>
        </div>
        <div className="rounded-lg border border-slate-800 bg-navy-900/60 p-2.5">
          <dt className="text-slate-400">{t.report.subdomain}</dt>
          <dd className="mt-0.5 font-mono break-all text-slate-100">
            {urlFindings.subdomain || t.report.noneLabel}
          </dd>
        </div>
      </dl>
    </section>
  );
}
