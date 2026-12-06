import { Eye, Radar, ShieldAlert } from 'lucide-react';
import { Header } from './components/Header';
import { SystemStatusPanel } from './components/SystemStatusPanel';
import { ThreatWorkbench } from './components/ThreatWorkbench';
import { useHealthCheck } from './hooks/useHealthCheck';

const PILLARS = [
  {
    title: 'Detect',
    description:
      'Flag deceptive urgency, spoofed sender patterns, and social engineering cues across suspicious messages, screenshots, and links.',
    icon: Radar,
  },
  {
    title: 'Understand',
    description:
      'Translate technical indicators into plain-language, evidence-backed explanations anyone can verify quickly.',
    icon: Eye,
  },
  {
    title: 'Protect',
    description:
      'Deliver calm, prioritized next steps to secure accounts, avoid payment traps, and report scams safely.',
    icon: ShieldAlert,
  },
] as const;

export function App() {
  const health = useHealthCheck();

  return (
    <div className="cyber-grid-bg flex min-h-screen flex-col bg-navy-950 text-slate-100">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-cyan-400 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-navy-950"
      >
        Skip to main content
      </a>

      <Header connectionState={health.state} />

      <main
        id="main-content"
        className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-10 px-4 py-8 sm:px-6 sm:py-12"
      >
        <section
          aria-labelledby="hero-heading"
          className="relative overflow-hidden rounded-3xl border border-cyan-500/20 bg-gradient-to-br from-navy-900 via-navy-900/95 to-navy-800/90 p-6 shadow-2xl shadow-black/40 sm:p-10"
        >
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-200">
              Gemini-Powered Digital Safety Assistant • Societal Benefit Track
            </p>
            <h1
              id="hero-heading"
              className="mt-4 text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl lg:text-5xl"
            >
              Clarity before you click.{' '}
              <span className="text-cyan-300">Protection you can trust.</span>
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              CyberRakshak AI transforms suspicious messages, screenshots, and
              URLs into structured, evidence-based threat assessments and
              personalized protective actions.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
            {PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="rounded-2xl border border-slate-800/90 bg-navy-950/70 p-4"
                >
                  <div className="flex items-center gap-2.5 text-cyan-300">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <h2 className="text-sm font-semibold tracking-wide uppercase">
                      {pillar.title}
                    </h2>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        <ThreatWorkbench />

        <SystemStatusPanel health={health} />
      </main>

      <footer className="border-t border-slate-800/80 bg-navy-950/90 py-6">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-2 px-4 text-xs text-slate-400 sm:flex-row sm:items-center sm:px-6">
          <p>CyberRakshak AI — Detect. Understand. Protect.</p>
          <p>PromptWars × Hoollow 1.0 • Challenge: Societal Benefit</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
