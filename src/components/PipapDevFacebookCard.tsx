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
    className={`pipap-fb-card flex min-h-[56px] w-full shrink-0 cursor-pointer items-center justify-between gap-3 rounded-2xl px-4 py-2 text-[#F4F8FF] no-underline ${className}`}
    aria-label="PIPAP DEV — facebook.com/pipap.tvorba"
  >
    <span className="pipap-fb-shine" aria-hidden="true" />
    <span className="relative z-10 flex min-w-0 items-center gap-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1877F2] text-white shadow-md">
        <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
          <path d="M13.5 21v-8.1h2.7l.4-3.15h-3.1V7.74c0-.91.25-1.53 1.56-1.53h1.66V3.4A22.5 22.5 0 0 0 14.3 3.25c-2.4 0-4.05 1.46-4.05 4.15v2.35H7.53v3.15h2.72V21h3.25Z" />
        </svg>
      </span>
      <span className="flex min-w-0 flex-col leading-tight">
        <span className="font-arcade text-[15px] tracking-wide text-white sm:text-[17px]">
          PIPAP DEV
        </span>
        <span className="truncate font-body text-[14px] font-bold text-[#CBE8FF] sm:text-[16px]">
          Facebook · facebook.com/pipap.tvorba
        </span>
      </span>
    </span>
    <span className="relative z-10 inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-white/30 bg-white/12 px-3 py-1.5 font-body text-[14px] font-extrabold text-white sm:text-[15px]">
      <span className="hide-mobile-port">{isEnglish ? 'Open' : 'Otevřít'}</span>
      <ExternalLink className="h-4 w-4" aria-hidden="true" />
    </span>
  </a>
);
