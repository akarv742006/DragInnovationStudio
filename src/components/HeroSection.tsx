import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, GameController } from '@phosphor-icons/react';
import { HeroCanvas3D } from './HeroCanvas3D';
import { StudioLogo } from './StudioLogo';

export function HeroSection() {
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="top"
      className="relative min-h-[100dvh] pt-20 pb-12 sm:pt-24 sm:pb-16 flex items-center"
    >
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6 space-y-6"
        >
          <StudioLogo size="hero" />

          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.06] text-[var(--text-primary)]">
            Turning Game Concepts Into Playable Titles.
          </h1>

          <p className="text-lg sm:text-xl text-[var(--text-secondary)] leading-relaxed max-w-[46ch]">
            DRAG Innovation Studio (also known as Drag Innovation Studios) is an indie game development and social content creator team led by CEO Akash K.
          </p>

          <div className="flex flex-wrap items-center gap-3.5 pt-1">
            <a
              href="#team"
              className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent-fill)] px-6 py-3.5 text-base font-semibold text-[var(--accent-contrast-text)] hover:brightness-110 active:scale-[0.98] transition-all whitespace-nowrap"
            >
              <span>Meet the Team</span>
              <ArrowRight size={18} weight="bold" />
            </a>

            <a
              href="#flagship"
              className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-3.5 text-base font-semibold text-[var(--text-primary)] hover:border-[var(--border-accent)] active:scale-[0.98] transition-all whitespace-nowrap"
            >
              <GameController size={19} weight="duotone" className="text-[var(--accent-primary)]" />
              <span>Current Project</span>
            </a>
          </div>
        </motion.div>

        <motion.div
          initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.65, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6"
        >
          <HeroCanvas3D />
        </motion.div>
      </div>
    </section>
  );
}
