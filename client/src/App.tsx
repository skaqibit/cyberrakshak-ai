import { SpeedInsights } from '@vercel/speed-insights/react';
import { ArrowDownRight, Eye, Radar, ShieldAlert } from 'lucide-react';
import { EmergencyRecoveryAssistant } from './components/EmergencyRecoveryAssistant';
import { Header } from './components/Header';
import { SystemStatusPanel } from './components/SystemStatusPanel';
import { ThreatWorkbench } from './components/ThreatWorkbench';
import { LanguageProvider } from './context/LanguageContext';
import { useLanguage } from './context/languageStore';
import { useHealthCheck } from './hooks/useHealthCheck';

function AppShell() {
  const health = useHealthCheck();
  const { t } = useLanguage();

  const pillars = [
    {
      id: 'detect',
      title: t.hero.pillars.detectTitle,
      summary: t.hero.pillars.detectSummary,
      icon: Radar,
    },
    {
      id: 'understand',
      title: t.hero.pillars.understandTitle,
      summary: t.hero.pillars.understandSummary,
      icon: Eye,
    },
    {
      id: 'protect',
      title: t.hero.pillars.protectTitle,
      summary: t.hero.pillars.protectSummary,
      icon: ShieldAlert,
    },
  ] as const;

  return (
    <div className="cyber-grid-bg flex min-h-screen flex-col bg-navy-950 text-slate-100">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-cyan-400 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-navy-950"
      >
        {t.skipToMain}
      </a>

      <Header connectionState={health.state} />

      <main
        id="main-content"
        className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 sm:gap-8 sm:px-6 sm:py-8"
      >
        {/* Compact Hero */}
        <section
          aria-labelledby="hero-heading"
          className="relative overflow-hidden rounded-2xl border border-cyan-500/20 bg-gradient-to-br from-navy-900 via-navy-900/95 to-navy-800/90 p-5 shadow-2xl shadow-black/45 sm:p-7"
        >
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl space-y-2.5">
              <p className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-[11px] font-semibold tracking-wide text-cyan-200 uppercase">
                {t.hero.eyebrow}
              </p>
              <h1
                id="hero-heading"
                className="text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl lg:text-4xl"
              >
                {t.hero.titlePrefix}{' '}
                <span className="text-cyan-300">{t.hero.titleHighlight}</span>
              </h1>
              <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
                {t.hero.subtitle}
              </p>
            </div>

            <div className="flex shrink-0 flex-col gap-2 sm:flex-row lg:flex-col">
              <a
                href="#workbench-heading"
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-cyan-400 px-4 py-2 text-xs font-semibold text-navy-950 shadow-lg shadow-cyan-500/20 transition hover:bg-cyan-300 sm:text-sm"
              >
                <span>{t.hero.scanCta}</span>
                <ArrowDownRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>
              <a
                href="#emergency-recovery"
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-rose-400/40 bg-rose-950/35 px-4 py-2 text-xs font-semibold text-rose-100 transition hover:border-rose-300/60 hover:bg-rose-950/55 sm:text-sm"
              >
                <span>{t.hero.emergencyCta}</span>
              </a>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {pillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.id}
                  className="flex items-start gap-3 rounded-xl border border-slate-800/90 bg-navy-950/75 px-3.5 py-3"
                >
                  <Icon
                    className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300"
                    aria-hidden="true"
                  />
                  <div>
                    <h2 className="text-xs font-semibold tracking-wider text-cyan-200 uppercase">
                      {pillar.title}
                    </h2>
                    <p className="mt-0.5 text-xs leading-snug text-slate-300">
                      {pillar.summary}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <ThreatWorkbench />

        <EmergencyRecoveryAssistant />

        <SystemStatusPanel health={health} />
      </main>

      <footer className="border-t border-slate-800/80 bg-navy-950/90 py-5">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-2 px-4 text-xs text-slate-400 sm:flex-row sm:items-center sm:px-6">
          <p>{t.footer.brand}</p>
          <p>{t.footer.event}</p>
        </div>
      </footer>
    </div>
  );
}

export function App() {
  return (
    <LanguageProvider>
      <AppShell />
      <SpeedInsights />
    </LanguageProvider>
  );
}

export default App;
