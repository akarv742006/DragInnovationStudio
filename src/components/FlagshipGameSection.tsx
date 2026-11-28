import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { CheckCircle, Crown, Devices, FilmStrip, GameController, Strategy } from '@phosphor-icons/react';
import { FLAGSHIP_GAME, STUDIO_INFO } from '../data/studioData';
import { PoliticalBoard3D } from './PoliticalBoard3D';

export function FlagshipGameSection() {
  const [activeMechanicId, setActiveMechanicId] = useState(FLAGSHIP_GAME.mechanics[1].id);
  const reduceMotion = useReducedMotion();

  const activeMechanic =
    FLAGSHIP_GAME.mechanics.find((m) => m.id === activeMechanicId) ?? FLAGSHIP_GAME.mechanics[0];

  return (
    <section id="flagship" className="py-20 sm:py-28 border-t border-[var(--border-subtle)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-4xl space-y-4"
        >
          <p className="font-mono text-xs sm:text-sm uppercase tracking-[0.2em] text-[var(--accent-primary)]">
            OVERVIEW &amp; CURRENT PROJECT
          </p>
          <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[var(--text-primary)]">
            {FLAGSHIP_GAME.title}
          </h2>
          <p className="text-lg sm:text-xl text-[var(--text-secondary)] leading-relaxed max-w-[62ch]">
            {FLAGSHIP_GAME.summary}
          </p>
        </motion.div>

        {/* Studio Overview Pillars from Official Bio: Game Development + Social & Gaming Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {STUDIO_INFO.overviewPillars.map((pillar, idx) => {
            const Icon = idx === 0 ? GameController : FilmStrip;
            return (
              <div
                key={pillar.title}
                className="armor-panel rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 flex items-start gap-4"
              >
                <div className="w-12 h-12 rounded-xl border border-[var(--border-accent)] bg-[var(--bg-elevated)] flex items-center justify-center text-[var(--accent-primary)] shrink-0">
                  <Icon size={24} weight="duotone" />
                </div>
                <div className="space-y-2">
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                    {pillar.title}
                  </h3>
                  <p className="text-base text-[var(--text-secondary)] leading-relaxed">
                    {pillar.detail}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="armor-panel rounded-2xl border border-[var(--border-accent)] bg-[var(--bg-surface)] p-5 sm:p-8 lg:p-10 space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left: Key Art + Genre/Status + Interactive Mechanic Tabs */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-6">
              <div className="overflow-hidden rounded-xl border border-[var(--border-subtle)] aspect-video bg-[var(--bg-elevated)]">
                <img
                  src={FLAGSHIP_GAME.imageSrc}
                  alt="Kingmaker of Indian Politics game concept art"
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>

              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-3 text-sm font-medium text-[var(--text-secondary)]">
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-accent)] bg-[var(--bg-elevated)] px-3.5 py-2 text-[var(--accent-primary)]">
                    <Crown size={16} weight="duotone" />
                    <span>{FLAGSHIP_GAME.genre}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2">
                    <Devices size={16} weight="duotone" className="text-[var(--accent-secondary)]" />
                    <span>{FLAGSHIP_GAME.status}</span>
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5" role="tablist" aria-label="Game mechanics">
                  {FLAGSHIP_GAME.mechanics.map((mech) => {
                    const selected = mech.id === activeMechanic.id;
                    return (
                      <button
                        key={mech.id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setActiveMechanicId(mech.id)}
                        className={`text-left rounded-lg border px-3.5 py-3 text-sm sm:text-base font-medium transition-all cursor-pointer ${
                          selected
                            ? 'border-[var(--accent-primary)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                            : 'border-[var(--border-subtle)] bg-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        <span className="inline-flex items-center gap-2">
                          <Strategy
                            size={16}
                            weight="duotone"
                            className={selected ? 'text-[var(--accent-primary)]' : ''}
                          />
                          <span>{mech.title}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/70 p-5 space-y-2">
                  <div className="flex items-center gap-2 text-base sm:text-lg font-bold text-[var(--text-primary)]">
                    <CheckCircle size={18} weight="duotone" className="text-[var(--accent-primary)]" />
                    <span>{activeMechanic.title}</span>
                  </div>
                  <p className="text-base text-[var(--text-secondary)] leading-relaxed">
                    {activeMechanic.summary}
                  </p>
                </div>
              </div>
            </div>

            {/* Right: Interactive Tactical Board + Exclusive Project Details */}
            <div className="lg:col-span-7 flex flex-col justify-between gap-5">
              <PoliticalBoard3D
                mechanics={FLAGSHIP_GAME.mechanics}
                activeId={activeMechanic.id}
                onSelectMechanic={setActiveMechanicId}
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {FLAGSHIP_GAME.projectDetails.map((detail) => (
                  <div
                    key={detail.label}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/65 p-5 space-y-2"
                  >
                    <p className="text-xs font-mono uppercase tracking-wider text-[var(--accent-primary)]">
                      {detail.label}
                    </p>
                    <p className="text-base sm:text-lg font-bold text-[var(--text-primary)]">
                      {detail.value}
                    </p>
                    <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                      {detail.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
