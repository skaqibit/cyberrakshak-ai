import {
  AlertOctagon,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Info,
  LifeBuoy,
  Loader2,
  ShieldAlert,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react';
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import {
  getLocalizedUserSituations,
  type RecoveryGuidanceResponse,
  type UserExposureSituation,
} from '@cyberrakshak/shared';
import { useLanguage } from '../context/languageStore';
import { fetchRecoveryGuidance } from '../services/api';
import { RecoveryActionsList } from './RecoveryActionsList';

const SITUATION_STYLE_META: Record<
  UserExposureSituation,
  { icon: LucideIcon; badgeClass: string }
> = {
  received_only: {
    icon: ShieldCheck,
    badgeClass: 'border-cyan-500/35 bg-cyan-950/50 text-cyan-200',
  },
  clicked_link: {
    icon: AlertTriangle,
    badgeClass: 'border-amber-400/40 bg-amber-950/50 text-amber-200',
  },
  shared_credentials: {
    icon: ShieldAlert,
    badgeClass: 'border-orange-400/45 bg-orange-950/55 text-orange-100',
  },
  transferred_money: {
    icon: AlertOctagon,
    badgeClass: 'border-rose-400/50 bg-rose-950/60 text-rose-100',
  },
};

export function EmergencyRecoveryAssistant() {
  const { language, t } = useLanguage();
  const [selectedSituation, setSelectedSituation] =
    useState<UserExposureSituation | null>(null);
  const [refreshNonce, setRefreshNonce] = useState(0);
  const [resolvedResult, setResolvedResult] = useState<{
    key: string;
    guidance: RecoveryGuidanceResponse;
  } | null>(null);
  const [resolvedError, setResolvedError] = useState<{
    key: string;
    message: string;
  } | null>(null);
  const [expanded, setExpanded] = useState(true);

  const sectionBodyId = useId();
  const radioRefs = useRef<Record<UserExposureSituation, HTMLButtonElement | null>>({
    received_only: null,
    clicked_link: null,
    shared_credentials: null,
    transferred_money: null,
  });

  const localizedSituations = getLocalizedUserSituations(language);
  const targetKey = selectedSituation
    ? `${selectedSituation}:${language}:${refreshNonce}`
    : null;

  const guidance =
    targetKey && resolvedResult?.key === targetKey
      ? resolvedResult.guidance
      : null;
  const errorMessage =
    targetKey && resolvedError?.key === targetKey
      ? resolvedError.message
      : null;
  const loading = Boolean(targetKey && !guidance && !errorMessage);

  useEffect(() => {
    if (!selectedSituation || !targetKey) {
      return;
    }

    let cancelled = false;
    const situation = selectedSituation;
    const activeKey = targetKey;

    fetchRecoveryGuidance(situation, language)
      .then((response) => {
        if (!cancelled) {
          setResolvedError(null);
          setResolvedResult({ key: activeKey, guidance: response });
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setResolvedResult(null);
          setResolvedError({
            key: activeKey,
            message:
              err instanceof Error ? err.message : t.recovery.defaultFetchError,
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [selectedSituation, language, refreshNonce, targetKey, t.recovery.defaultFetchError]);

  function handleSelectSituation(situation: UserExposureSituation): void {
    setExpanded(true);
    if (selectedSituation === situation) {
      setRefreshNonce((prev) => prev + 1);
      return;
    }
    setSelectedSituation(situation);
  }

  function handleRadioKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    currentIndex: number
  ): void {
    const total = localizedSituations.length;
    let nextIndex: number | null = null;

    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextIndex = (currentIndex + 1) % total;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextIndex = (currentIndex - 1 + total) % total;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = total - 1;
    }

    if (nextIndex === null) {
      return;
    }

    const nextSituation = localizedSituations[nextIndex];
    if (!nextSituation) {
      return;
    }

    event.preventDefault();
    handleSelectSituation(nextSituation.id);
    radioRefs.current[nextSituation.id]?.focus();
  }

  return (
    <section
      id="emergency-recovery"
      aria-labelledby="emergency-recovery-heading"
      className="rounded-2xl border border-cyan-500/20 bg-navy-900/80 p-5 shadow-xl shadow-black/35 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rose-400/35 bg-rose-500/10 text-rose-200">
            <LifeBuoy className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2
              id="emergency-recovery-heading"
              className="text-base font-semibold text-slate-50 sm:text-lg"
            >
              {t.recovery.heading}
            </h2>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-300 sm:text-sm">
              {t.recovery.subtitle}
            </p>
          </div>
        </div>

        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={sectionBodyId}
          onClick={() => setExpanded((prev) => !prev)}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-700 bg-navy-950/85 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-cyan-400/40 hover:text-cyan-100"
        >
          <span>{expanded ? t.recovery.collapse : t.recovery.expand}</span>
          {expanded ? (
            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>
      </div>

      {expanded && (
        <div id={sectionBodyId} className="mt-5 space-y-5 animate-cr-enter">
          <div
            role="radiogroup"
            aria-label={t.recovery.radiogroupAria}
            className="grid grid-cols-1 gap-3 sm:grid-cols-2"
          >
            {localizedSituations.map((item, index) => {
              const meta = SITUATION_STYLE_META[item.id];
              const Icon = meta.icon;
              const isSelected = selectedSituation === item.id;
              const isTabbable = selectedSituation
                ? isSelected
                : index === 0;

              return (
                <button
                  key={item.id}
                  ref={(el) => {
                    radioRefs.current[item.id] = el;
                  }}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  tabIndex={isTabbable ? 0 : -1}
                  onClick={() => handleSelectSituation(item.id)}
                  onKeyDown={(e) => handleRadioKeyDown(e, index)}
                  className={`flex min-h-[44px] flex-col items-start justify-between gap-2 rounded-xl border p-4 text-left transition ${
                    isSelected
                      ? 'border-cyan-400/70 bg-cyan-500/12 shadow-[0_0_24px_rgba(34,211,238,0.14)]'
                      : 'border-slate-800 bg-navy-950/75 hover:border-cyan-500/35 hover:bg-navy-950'
                  }`}
                >
                  <div className="flex w-full flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}
                    >
                      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>{t.recovery.situationTags[item.id]}</span>
                    </span>

                    {isSelected && (
                      <span className="text-[11px] font-semibold text-cyan-300">
                        {t.recovery.selectedBadge}
                      </span>
                    )}
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-slate-50">
                      {item.label}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300">
                      {item.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          <div aria-live="polite">
            {loading && (
              <div className="flex items-center gap-2.5 rounded-xl border border-cyan-500/25 bg-navy-950/80 px-4 py-3 text-sm text-cyan-100">
                <Loader2
                  className="h-4 w-4 animate-spin text-cyan-300"
                  aria-hidden="true"
                />
                <span>{t.recovery.loadingText}</span>
              </div>
            )}

            {errorMessage && (
              <div
                role="alert"
                className="space-y-1.5 rounded-xl border border-rose-500/40 bg-rose-950/40 px-4 py-3 text-xs text-rose-100"
              >
                <div className="flex items-start gap-2.5">
                  <AlertTriangle
                    className="mt-0.5 h-4 w-4 shrink-0 text-rose-300"
                    aria-hidden="true"
                  />
                  <span>{errorMessage}</span>
                </div>
                <p className="pl-6 text-[11px] text-rose-100/90">
                  {t.recovery.offlineTip}
                </p>
              </div>
            )}

            {!loading && guidance && (
              <div className="space-y-4 rounded-xl border border-slate-800 bg-navy-950/60 p-4 animate-cr-enter sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <ShieldAlert
                      className="h-4 w-4 text-cyan-300"
                      aria-hidden="true"
                    />
                    <h3 className="text-sm font-semibold text-slate-100">
                      {t.recovery.actionPlanHeading}
                    </h3>
                  </div>
                  <span className="rounded-full border border-cyan-400/35 bg-cyan-950/50 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-200 uppercase">
                    {t.recovery.urgencyPrefix}{' '}
                    {t.report.urgencyLabels[guidance.urgency]}
                  </span>
                </div>

                <RecoveryActionsList actions={guidance.recommendedActions} />

                <p className="flex items-start gap-2 rounded-lg border border-slate-800/80 bg-navy-900/70 px-3 py-2.5 text-[11px] leading-relaxed text-slate-300">
                  <Info
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-300"
                    aria-hidden="true"
                  />
                  <span>{guidance.disclaimer}</span>
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
