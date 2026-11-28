export function StudioLogo({
  compact = false,
  size = 'nav',
}: {
  compact?: boolean;
  size?: 'nav' | 'hero';
}) {
  const isHero = size === 'hero';

  return (
    <a
      href="#top"
      className="group inline-flex flex-col items-start focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] rounded-lg select-none"
      aria-label="DRAG Innovation Studio Home"
    >
      <svg
        viewBox="0 0 248 44"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className={isHero ? 'h-10 sm:h-12 w-auto' : 'h-6 sm:h-7 w-auto'}
      >
        <path
          d="M4 5H34C44.5 5 51 11.2 51 22C51 32.8 44.5 39 34 39H4V5ZM13.5 13V31H33C38.8 31 41.5 27.6 41.5 22C41.5 16.4 38.8 13 33 13H13.5Z"
          className="fill-[var(--text-primary)]"
        />
        <path
          d="M62 5H94.5C103.5 5 109 10 109 17.5C109 23.6 105.2 27.9 99 29.4L110.5 39H97.5L87.5 30H71.5V39H62V5ZM71.5 12.8V22.4H93C97.4 22.4 99.6 20.5 99.6 17.6C99.6 14.7 97.4 12.8 93 12.8H71.5Z"
          className="fill-[var(--text-primary)]"
        />
        <path
          d="M119 39L141.5 6.5C143 4.4 147 4.4 148.5 6.5L171 39H159.5L145 17L130.5 39H119Z"
          className="fill-[var(--text-primary)]"
        />
        <path d="M145 25.5L153 39H137L145 25.5Z" fill="#24DC6D" />
        <path
          d="M204 5H238V13H205C197 13 192.5 16.6 192.5 22C192.5 27.4 197 31 205 31H230V24.5H211V17.5H239.5V39H204C190.5 39 182.5 31.8 182.5 22C182.5 12.2 190.5 5 204 5Z"
          className="fill-[var(--text-primary)]"
        />
      </svg>

      {!compact && (
        <div
          className={`mt-1 flex items-center font-display font-semibold uppercase ${
            isHero
              ? 'gap-2.5 text-xs sm:text-sm tracking-[0.28em]'
              : 'gap-1.5 text-[9px] sm:text-[10px] tracking-[0.26em]'
          }`}
        >
          <span className="text-[var(--text-primary)]">INNOVATION</span>
          <span className="bg-gradient-to-r from-[#86EFAC] via-[#24DC6D] to-[#137A3D] bg-clip-text text-transparent">
            STUDIO
          </span>
        </div>
      )}
    </a>
  );
}
