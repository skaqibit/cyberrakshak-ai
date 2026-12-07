import { Image as ImageIcon } from 'lucide-react';
import type { ImageFindings } from '@cyberrakshak/shared';
import type { UiTranslations } from '../../i18n/types';

interface ImageFindingsSectionProps {
  imageFindings: ImageFindings;
  t: UiTranslations;
}

/**
 * Displays sanitized screenshot metadata and AI-extracted visual findings
 * (rendering any extracted URLs strictly as non-clickable text).
 */
export function ImageFindingsSection({
  imageFindings,
  t,
}: ImageFindingsSectionProps) {
  return (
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
          {imageFindings.width}×{imageFindings.height} •{' '}
          {Math.max(1, Math.round(imageFindings.sizeBytes / 1024))} KB •{' '}
          {imageFindings.metadataStripped
            ? t.report.metadataStripped
            : t.report.metadataIntact}
        </span>
      </div>

      {!imageFindings.available ? (
        <p className="rounded-lg border border-amber-500/30 bg-amber-950/30 p-3 text-xs text-amber-100">
          {imageFindings.notes ?? t.report.imageUnavailableFallback}
        </p>
      ) : (
        <div className="space-y-3 text-xs">
          {imageFindings.visibleContentSummary && (
            <div className="rounded-lg border border-slate-800 bg-navy-900/70 p-3">
              <p className="font-semibold text-slate-300">
                {t.report.visibleSummaryLabel}
              </p>
              <p className="mt-1 leading-relaxed text-slate-200">
                {imageFindings.visibleContentSummary}
              </p>
            </div>
          )}

          {imageFindings.suspiciousRequests.length > 0 && (
            <div>
              <p className="font-semibold text-slate-300">
                {t.report.suspiciousRequestsLabel}
              </p>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-slate-300">
                {imageFindings.suspiciousRequests.map((req, i) => (
                  <li key={i}>{req}</li>
                ))}
              </ul>
            </div>
          )}

          {imageFindings.paymentDemands.length > 0 && (
            <div>
              <p className="font-semibold text-rose-200">
                {t.report.paymentDemandsLabel}
              </p>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-rose-100">
                {imageFindings.paymentDemands.map((demand, i) => (
                  <li key={i}>{demand}</li>
                ))}
              </ul>
            </div>
          )}

          {imageFindings.visibleUrls.length > 0 && (
            <div>
              <p className="font-semibold text-amber-200">
                {t.report.visibleUrlsLabel}
              </p>
              <ul className="mt-1 space-y-1">
                {imageFindings.visibleUrls.map((visibleUrl, i) => (
                  <li key={i}>
                    <code className="block break-all rounded border border-slate-800 bg-navy-900 px-2.5 py-1 font-mono text-amber-200 select-all">
                      {visibleUrl}
                    </code>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {imageFindings.unreadableOrMissing.length > 0 && (
            <div>
              <p className="font-semibold text-slate-300">
                {t.report.unreadableDetailsLabel}
              </p>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-slate-400">
                {imageFindings.unreadableOrMissing.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
