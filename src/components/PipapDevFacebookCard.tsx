import React from 'react';
import { ExternalLink } from 'lucide-react';

export interface PipapDevFacebookCardProps {
  isEnglish: boolean;
  className?: string;
}

export const PipapDevFacebookCard: React.FC<PipapDevFacebookCardProps> = ({
  isEnglish,
  className = '',
}) => (
  <a
    href="https://www.facebook.com/pipap.tvorba"
    target="_blank"
    rel="noopener noreferrer"
    className={`pipap-fb-card flex w-full shrink-0 cursor-pointer items-center justify-between text-[#F4F8FF] no-underline ${className}`}
    style={{
      minHeight: 'var(--ui-btn-h-lg)',
      padding: 'var(--ui-pad-sm) var(--ui-pad)',
      gap: 'var(--ui-gap)',
      borderRadius: 'var(--ui-radius)',
    }}
    aria-label="PIPAP DEV — facebook.com/pipap.tvorba"
  >
    <span className="pipap-fb-shine" aria-hidden="true" />
    <span className="relative z-10 flex min-w-0 items-center" style={{ gap: 'var(--ui-gap)' }}>
      <span
        className="pipap-fb-icon-box flex shrink-0 items-center justify-center rounded-xl bg-[#1877F2] text-white shadow-md"
        style={{
          width: 'clamp(30px, 6.2dvh, 42px)',
          height: 'clamp(30px, 6.2dvh, 42px)',
        }}
      >
        <svg viewBox="0 0 24 24" className="fluid-icon fill-current" aria-hidden="true">
          <path d="M13.5 21v-8.1h2.7l.4-3.15h-3.1V7.74c0-.91.25-1.53 1.56-1.53h1.66V3.4A22.5 22.5 0 0 0 14.3 3.25c-2.4 0-4.05 1.46-4.05 4.15v2.35H7.53v3.15h2.72V21h3.25Z" />
        </svg>
      </span>
      <span className="flex min-w-0 flex-col leading-snug">
        <span className="pipap-fb-title whitespace-nowrap py-0.5 font-arcade leading-normal tracking-wide text-white" style={{ fontSize: 'max(12px, var(--ui-text-base))' }}>
          PIPAP DEV
        </span>
        <span className="pipap-fb-sub truncate font-body font-bold text-[#CBE8FF]" style={{ fontSize: 'var(--ui-text-xs)' }}>
          Facebook · facebook.com/pipap.tvorba
        </span>
      </span>
    </span>
    <span
      className="relative z-10 inline-flex shrink-0 items-center gap-1 rounded-xl border border-white/30 bg-white/12 font-body font-extrabold text-white"
      style={{
        padding: 'clamp(4px, 0.7dvh, 7px) clamp(8px, 1.4dvw, 13px)',
        fontSize: 'var(--ui-text-xs)',
      }}
    >
      <span className="hide-mobile-port">{isEnglish ? 'Open' : 'Otevřít'}</span>
      <ExternalLink className="fluid-icon-sm" aria-hidden="true" />
    </span>
  </a>
);
