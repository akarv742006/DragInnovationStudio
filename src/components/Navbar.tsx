import { useState } from 'react';
import { Cpu, FilmSlate, List, Moon, Sun, X } from '@phosphor-icons/react';
import { usePerformance } from '../context/PerformanceContext';
import { GraphicsPreference } from '../utils/deviceTier';
import { StudioLogo } from './StudioLogo';

const NAV_LINKS = [
  { href: '#team', label: 'Team' },
  { href: '#flagship', label: 'Current Project' },
  { href: '#contact', label: 'Contact' },
];

const TIER_LABELS: Record<GraphicsPreference, string> = {
  auto: 'Auto',
  ultra: 'Ultra',
  balanced: 'Balanced',
  lite: 'Lite',
};

export function Navbar({ onReplayIntro }: { onReplayIntro: () => void }) {
  const { preference, setPreference, resolvedTier, theme, toggleTheme } = usePerformance();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="fixed top-0 inset-x-0 z-40 h-16 border-b border-[var(--border-subtle)] bg-[var(--bg-glass)] backdrop-blur-md glass-surface">
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        <StudioLogo />

        <nav className="hidden lg:flex items-center gap-8" aria-label="Primary navigation">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-2.5">
          <button
            type="button"
            onClick={onReplayIntro}
            title="Replay cinematic DRAG intro with audio"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-accent)] transition-colors cursor-pointer whitespace-nowrap"
          >
            <FilmSlate size={15} weight="duotone" className="text-[var(--accent-primary)]" />
            <span>Replay Intro</span>
          </button>

          <div className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5">
            <Cpu size={15} weight="duotone" className="text-[var(--accent-primary)] shrink-0" />
            <label htmlFor="graphics-tier-select" className="sr-only">
              Graphics Mode
            </label>
            <select
              id="graphics-tier-select"
              value={preference}
              onChange={(e) => setPreference(e.target.value as GraphicsPreference)}
              className="bg-transparent text-xs font-medium text-[var(--text-primary)] focus:outline-none cursor-pointer"
              title={`Active renderer: ${resolvedTier.toUpperCase()}`}
            >
              {(Object.keys(TIER_LABELS) as GraphicsPreference[]).map((key) => (
                <option
                  key={key}
                  value={key}
                  className="bg-[var(--bg-surface)] text-[var(--text-primary)]"
                >
                  {key === 'auto' ? `Auto (${resolvedTier})` : TIER_LABELS[key]}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-accent)] transition-colors cursor-pointer"
          >
            {theme === 'dark' ? <Sun size={16} weight="duotone" /> : <Moon size={16} weight="duotone" />}
          </button>

          <a
            href="#contact"
            className="inline-flex items-center justify-center rounded-lg bg-[var(--accent-fill)] px-4 py-2 text-xs font-semibold text-[var(--accent-contrast-text)] hover:brightness-110 active:scale-[0.98] transition-all whitespace-nowrap"
          >
            Contact Studio
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
          className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
        >
          {mobileOpen ? <X size={20} weight="bold" /> : <List size={20} weight="bold" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-4 space-y-3 shadow-xl">
          <div className="grid grid-cols-3 gap-2">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center min-h-[44px] px-2 rounded-lg border border-[var(--border-subtle)] text-xs font-medium text-[var(--text-primary)] text-center"
              >
                {item.label}
              </a>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onReplayIntro();
              }}
              className="min-h-[44px] px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] inline-flex items-center gap-1.5 text-xs font-medium"
            >
              <FilmSlate size={15} weight="duotone" className="text-[var(--accent-primary)]" />
              <span>Intro</span>
            </button>

            <select
              aria-label="Graphics Mode"
              value={preference}
              onChange={(e) => setPreference(e.target.value as GraphicsPreference)}
              className="flex-1 min-h-[44px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 text-xs font-medium text-[var(--text-primary)]"
            >
              {(Object.keys(TIER_LABELS) as GraphicsPreference[]).map((key) => (
                <option key={key} value={key}>
                  {key === 'auto' ? `Auto (${resolvedTier})` : TIER_LABELS[key]}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="min-h-[44px] px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] inline-flex items-center gap-2 text-xs font-medium"
            >
              {theme === 'dark' ? <Sun size={16} weight="duotone" /> : <Moon size={16} weight="duotone" />}
              <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
            </button>

            <a
              href="#contact"
              onClick={() => setMobileOpen(false)}
              className="min-h-[44px] px-4 rounded-lg bg-[var(--accent-fill)] text-[var(--accent-contrast-text)] inline-flex items-center text-xs font-semibold whitespace-nowrap"
            >
              Contact Studio
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
