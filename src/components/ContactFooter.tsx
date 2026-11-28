import React, { useState } from 'react';
import {
  CheckCircle,
  FacebookLogo,
  InstagramLogo,
  PaperPlaneRight,
  WarningCircle,
  YoutubeLogo,
} from '@phosphor-icons/react';
import { STUDIO_INFO } from '../data/studioData';
import { StudioLogo } from './StudioLogo';

interface FormState {
  name: string;
  email: string;
  platform: string;
  message: string;
}

const CHANNEL_ICONS = {
  Facebook: FacebookLogo,
  YouTube: YoutubeLogo,
  Instagram: InstagramLogo,
};

export function ContactFooter() {
  const [form, setForm] = useState<FormState>({
    name: '',
    email: '',
    platform: 'Cross-Platform Game',
    message: '',
  });
  const [error, setError] = useState<string>('');
  const [submitted, setSubmitted] = useState<boolean>(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.includes('@') || form.message.trim().length < 10) {
      setError('Please enter your name, a valid email address, and at least 10 characters about your project.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  return (
    <footer id="contact" className="py-16 sm:py-24 border-t border-[var(--border-subtle)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-6">
            <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[var(--text-primary)]">
              Official Profiles &amp; Contact
            </h2>
            <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
              Follow DRAG Innovation Studio for gaming memes, gamer reels, and development updates on Kingmaker of Indian Politics, or reach out to collaborate with Akash K and the team.
            </p>

            {/* Official Profiles & Channels */}
            <div className="space-y-3">
              {STUDIO_INFO.officialChannels.map((channel) => {
                const Icon = CHANNEL_ICONS[channel.platform];
                return (
                  <div
                    key={channel.id}
                    className="armor-panel rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex items-center gap-4"
                  >
                    <div className="w-11 h-11 rounded-lg border border-[var(--border-accent)] bg-[var(--bg-elevated)] flex items-center justify-center text-[var(--accent-primary)] shrink-0">
                      <Icon size={22} weight="duotone" />
                    </div>
                    <div>
                      <p className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)]">
                        {channel.platform}
                      </p>
                      <p className="text-base font-semibold text-[var(--text-primary)]">
                        {channel.handles.join(' & ')}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7 armor-panel rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8">
            {submitted ? (
              <div className="py-8 space-y-4">
                <div className="inline-flex items-center gap-2 text-[var(--accent-primary)] font-semibold text-lg">
                  <CheckCircle size={24} weight="duotone" />
                  <span>Brief Prepared for DRAG Innovation Studio</span>
                </div>
                <p className="text-base text-[var(--text-secondary)] leading-relaxed">
                  Thank you, {form.name}. Your inquiry for {form.platform} is ready. You can also send another message below if details change.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setForm({
                      name: '',
                      email: '',
                      platform: 'Cross-Platform Game',
                      message: '',
                    });
                  }}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--border-accent)] cursor-pointer"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <label htmlFor="contact-name" className="text-sm font-medium text-[var(--text-primary)]">
                      Your Name
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-base text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <label htmlFor="contact-email" className="text-sm font-medium text-[var(--text-primary)]">
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-base text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
                      required
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="contact-platform" className="text-sm font-medium text-[var(--text-primary)]">
                    Target Interest
                  </label>
                  <select
                    id="contact-platform"
                    name="platform"
                    value={form.platform}
                    onChange={(e) => setForm({ ...form, platform: e.target.value })}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-base text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
                  >
                    <option value="Cross-Platform Game">Cross-Platform Game</option>
                    <option value="Kingmaker Playtest Access">Kingmaker Playtest Access</option>
                    <option value="Social & Gaming Collaboration">Social &amp; Gaming Collaboration</option>
                    <option value="Backend & Multiplayer Systems">Backend &amp; Multiplayer Systems</option>
                  </select>
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="contact-message" className="text-sm font-medium text-[var(--text-primary)]">
                    Project Details
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={4}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-base text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)] resize-y"
                    required
                  />
                </div>

                {error && (
                  <p
                    role="alert"
                    className="inline-flex items-center gap-2 text-sm font-medium text-rose-400"
                  >
                    <WarningCircle size={16} weight="bold" className="shrink-0" />
                    <span>{error}</span>
                  </p>
                )}

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent-fill)] px-6 py-3.5 text-base font-semibold text-[var(--accent-contrast-text)] hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer"
                >
                  <span>Contact Studio</span>
                  <PaperPlaneRight size={17} weight="bold" />
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="pt-8 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <StudioLogo compact />
          <p className="text-sm text-[var(--text-muted)]">
            DRAG Innovation Studio (Drag Innovation Studios). Led by CEO Akash K. Drag -&gt; Drop -&gt; Innovation.
          </p>
        </div>
      </div>
    </footer>
  );
}
