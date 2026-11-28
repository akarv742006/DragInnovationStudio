import { motion, useReducedMotion } from 'motion/react';
import {
  Brain,
  CheckCircle,
  Code,
  Crown,
  Database,
  GameController,
  Megaphone,
  Palette,
  UserCheck,
  Users,
} from '@phosphor-icons/react';
import { TEAM_MEMBERS, TeamIconKey } from '../data/studioData';
import { MemberName3D } from './MemberName3D';

const ICON_MAP: Record<TeamIconKey, typeof Code> = {
  code: Code,
  organizer: UserCheck,
  database: Database,
  palette: Palette,
  gamepad: GameController,
  brain: Brain,
  users: Users,
  megaphone: Megaphone,
};

export function TeamSection() {
  const reduceMotion = useReducedMotion();

  return (
    <section id="team" className="py-20 sm:py-28 border-t border-[var(--border-subtle)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-5"
        >
          <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[var(--text-primary)]">
            Studio Team &amp; Dedicated Roles
          </h2>
          <p className="text-lg sm:text-xl text-[var(--text-secondary)] max-w-[62ch] leading-relaxed">
            Each member of DRAG Innovation Studio has their own dedicated showcase below with an interactive nameplate, role overview, core responsibilities, and project impact.
          </p>

          {/* Quick-jump index bar for all 8 members */}
          <nav
            aria-label="Jump to team member"
            className="flex flex-wrap gap-2.5 pt-2"
          >
            {TEAM_MEMBERS.map((member) => (
              <a
                key={member.id}
                href={`#member-${member.id}`}
                className={`rounded-lg border px-4 py-2 text-sm font-semibold transition-colors ${
                  member.isLeader
                    ? 'border-[var(--border-accent)] bg-[var(--accent-fill)] text-[var(--accent-contrast-text)] hover:brightness-110'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-accent)]'
                }`}
              >
                {member.name}
              </a>
            ))}
          </nav>
        </motion.div>

        {/* Dedicated Full-Width Showcase Area for Each Member */}
        <div className="space-y-10">
          {TEAM_MEMBERS.map((member) => {
            const Icon = ICON_MAP[member.icon];
            const isEmerald = member.accentHue === 'emerald';

            return (
              <motion.article
                key={member.id}
                id={`member-${member.id}`}
                initial={reduceMotion ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className={`armor-panel scroll-mt-24 rounded-2xl border p-6 sm:p-8 lg:p-10 space-y-8 ${
                  member.isLeader
                    ? 'border-[var(--border-accent)] bg-gradient-to-br from-[var(--bg-elevated)] via-[var(--bg-surface)] to-[var(--bg-surface)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                }`}
              >
                {/* Member 3D Nameplate Stage */}
                <MemberName3D
                  name={member.name}
                  role={member.role}
                  accentHue={member.accentHue}
                  isLeader={member.isLeader}
                />

                {/* Member Identity & Large Typography Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 pb-6 border-b border-[var(--border-subtle)]">
                  <div className="flex items-start sm:items-center gap-4 sm:gap-5">
                    <div
                      className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl border flex items-center justify-center shrink-0 ${
                        isEmerald || member.isLeader
                          ? 'border-[var(--border-accent)] bg-[var(--accent-fill)]/20 text-[var(--accent-primary)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--accent-secondary)]'
                      }`}
                    >
                      <Icon size={30} weight="duotone" />
                    </div>

                    <div className="space-y-1.5">
                      <div className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-accent)] bg-[var(--bg-elevated)] px-3 py-1 text-sm font-semibold text-[var(--accent-primary)]">
                        {member.isLeader && <Crown size={16} weight="duotone" />}
                        <span>{member.role}</span>
                      </div>
                      <h3 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[var(--text-primary)]">
                        {member.name}
                      </h3>
                    </div>
                  </div>

                  <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed max-w-[48ch]">
                    {member.summary}
                  </p>
                </div>

                {/* Member Detailed Responsibilities & Project Contribution */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
                  <div className="lg:col-span-7 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/55 p-6 space-y-4">
                    <h4 className="font-display text-lg sm:text-xl font-bold text-[var(--text-primary)]">
                      Key Responsibilities
                    </h4>
                    <ul className="space-y-3.5">
                      {member.responsibilities.map((resp) => (
                        <li
                          key={resp}
                          className="flex items-start gap-3 text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed"
                        >
                          <CheckCircle
                            size={20}
                            weight="duotone"
                            className="text-[var(--accent-primary)] shrink-0 mt-1"
                          />
                          <span>{resp}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="lg:col-span-5 rounded-xl border border-[var(--border-accent)] bg-[var(--bg-elevated)]/70 p-6 flex flex-col justify-between gap-4">
                    <div className="space-y-2.5">
                      <p className="font-mono text-xs sm:text-sm uppercase tracking-wider text-[var(--accent-primary)]">
                        Contribution to Current Project
                      </p>
                      <p className="text-base sm:text-lg font-medium text-[var(--text-primary)] leading-relaxed">
                        {member.projectImpact}
                      </p>
                    </div>

                    <a
                      href="#flagship"
                      className="inline-flex items-center text-sm font-semibold text-[var(--accent-primary)] hover:underline"
                    >
                      Inspect Kingmaker of Indian Politics -&gt;
                    </a>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
