import { Suspense, lazy, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { PerformanceProvider } from './context/PerformanceContext';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { CinematicIntro } from './components/CinematicIntro';

const TeamSection = lazy(() =>
  import('./components/TeamSection').then((m) => ({ default: m.TeamSection }))
);
const FlagshipGameSection = lazy(() =>
  import('./components/FlagshipGameSection').then((m) => ({ default: m.FlagshipGameSection }))
);
const ContactFooter = lazy(() =>
  import('./components/ContactFooter').then((m) => ({ default: m.ContactFooter }))
);

function SectionSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="h-64 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/50 animate-pulse" />
    </div>
  );
}

export function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [introRunId, setIntroRunId] = useState(0);

  const handleReplayIntro = () => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setIntroRunId((n) => n + 1);
    setShowIntro(true);
  };

  return (
    <MotionConfig reducedMotion="user">
      <PerformanceProvider>
        <div className="relative min-h-[100dvh] bg-[var(--bg-canvas)] text-[var(--text-primary)]">
          {showIntro && (
            <CinematicIntro
              key={introRunId}
              onComplete={() => setShowIntro(false)}
            />
          )}

          {/* Fixed Doomsday emerald portal glow backdrop */}
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(circle_at_72%_28%,rgba(34,229,111,0.16),rgba(19,122,61,0.1)_30%,transparent_58%),radial-gradient(ellipse_at_bottom_left,rgba(19,122,61,0.12),transparent_52%)]"
          />

          <Navbar onReplayIntro={handleReplayIntro} />

          <main className="relative z-10">
            <HeroSection />

            <Suspense fallback={<SectionSkeleton />}>
              <TeamSection />
            </Suspense>

            <Suspense fallback={<SectionSkeleton />}>
              <FlagshipGameSection />
            </Suspense>
          </main>

          <div className="relative z-10">
            <Suspense fallback={<SectionSkeleton />}>
              <ContactFooter />
            </Suspense>
          </div>
        </div>
      </PerformanceProvider>
    </MotionConfig>
  );
}

export default App;
