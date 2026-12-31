import React, { useState } from 'react';
import { Globe, Play, ShieldCheck, User } from 'lucide-react';
import {
  PipapDevBadge,
  PrivacyPolicyDialog,
  RetroArcadeBackdrop,
} from '../components/ArcadeUiComponents';
import { strings } from '../i18n/locale';

export interface AuthScreenProps {
  defaultName: string;
  isEnglish: boolean;
  onToggleLanguage: () => void;
  onEnterGame: (displayName: string, isGuest: boolean) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  defaultName,
  isEnglish,
  onToggleLanguage,
  onEnterGame,
}) => {
  const s = strings();
  const [name, setName] = useState(defaultName || 'Dominik');
  const [showPrivacy, setShowPrivacy] = useState(false);

  const handleNamedEnter = (e: React.FormEvent) => {
    e.preventDefault();
    onEnterGame(name.trim() || 'Dominik', false);
  };

  return (
    <RetroArcadeBackdrop>
      <div className="safe-area-shell flex h-full w-full items-center justify-center">
        <div className="grid w-full max-w-3xl grid-cols-1 items-center gap-4 rounded-2xl border-2 border-[#00E5FF]/70 bg-[#0D1B2A]/90 p-[clamp(0.85rem,2.8vh,1.5rem)] shadow-[0_0_40px_rgba(0,229,255,0.2)] sm:grid-cols-[auto_1fr]">
          {/* Left emblem */}
          <div className="hidden flex-col items-center gap-2 sm:flex">
            <img
              src="./images/art_app_emblem_1795461426095.jpg"
              alt={s.appName}
              className="h-[clamp(6.5rem,30vh,9.5rem)] w-[clamp(6.5rem,30vh,9.5rem)] rounded-2xl border-2 border-[#FFD600]/80 object-cover shadow-[0_0_24px_rgba(255,214,0,0.25)]"
            />
            <PipapDevBadge />
          </div>

          {/* Right form */}
          <div className="flex flex-col gap-2.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className="rounded-md border border-[#FFD600]/50 bg-[#FFD600]/12 px-2 py-0.5 font-arcade text-[#FFD600]"
                    style={{ fontSize: 'clamp(0.45rem, 1.2vh, 0.58rem)' }}
                  >
                    {s.authBadge}
                  </span>
                  <div className="sm:hidden">
                    <PipapDevBadge />
                  </div>
                </div>
                <h1
                  className="mt-1 font-arcade text-[#F4F8FF] tracking-wide"
                  style={{ fontSize: 'clamp(1rem, 3.6vh, 1.55rem)' }}
                >
                  {s.appName.toUpperCase()}
                </h1>
                <p
                  className="text-[#A8E6FF]/90"
                  style={{ fontSize: 'clamp(0.68rem, 1.7vh, 0.85rem)' }}
                >
                  {s.authTagline}
                </p>
              </div>
              <button
                type="button"
                onClick={onToggleLanguage}
                className="flex shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-[#00E5FF]/55 bg-[#16263A] px-2.5 py-1 font-arcade text-[#00E5FF] hover:bg-[#00E5FF]/15"
                style={{ fontSize: 'clamp(0.55rem, 1.4vh, 0.7rem)' }}
              >
                <Globe className="h-3.5 w-3.5" />
                {isEnglish ? 'EN' : 'CS'}
              </button>
            </div>

            <form onSubmit={handleNamedEnter} className="flex flex-col gap-2">
              <label
                htmlFor="player-name"
                className="font-arcade text-[#00E5FF]"
                style={{ fontSize: 'clamp(0.5rem, 1.3vh, 0.65rem)' }}
              >
                {s.authPlayerNameLabel}
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#00E5FF]/70" />
                <input
                  id="player-name"
                  type="text"
                  maxLength={24}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Dominik"
                  className="w-full rounded-xl border-2 border-[#2B4466] bg-[#080E17] py-2 pl-9 pr-3 font-body font-semibold text-[#F4F8FF] outline-none transition focus:border-[#00E5FF]"
                  style={{ fontSize: 'clamp(0.8rem, 2vh, 0.95rem)' }}
                />
              </div>

              <div className="mt-1 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="submit"
                  className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-[#39E75F] bg-[#39E75F]/20 py-2 font-arcade text-[#39E75F] shadow-[0_0_16px_rgba(57,231,95,0.2)] hover:bg-[#39E75F]/30"
                  style={{ fontSize: 'clamp(0.58rem, 1.5vh, 0.72rem)' }}
                >
                  <Play className="h-4 w-4 fill-current" />
                  {s.authGoogleSignIn}
                </button>
                <button
                  type="button"
                  onClick={() => onEnterGame(isEnglish ? 'Flat Guest' : 'Plochý Host', true)}
                  className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#2B4466] bg-[#16263A] py-2 font-arcade text-[#A8E6FF] hover:border-[#00E5FF] hover:text-white"
                  style={{ fontSize: 'clamp(0.54rem, 1.4vh, 0.68rem)' }}
                >
                  {s.authPlayLocal}
                </button>
              </div>
            </form>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[#A8E6FF]/75">
              <span
                className="flex items-center gap-1"
                style={{ fontSize: 'clamp(0.58rem, 1.3vh, 0.7rem)' }}
              >
                <ShieldCheck className="h-3.5 w-3.5 text-[#39E75F]" />
                {s.authSecurityNote}
              </span>
              <button
                type="button"
                onClick={() => setShowPrivacy(true)}
                className="cursor-pointer underline decoration-[#00E5FF]/60 underline-offset-2 hover:text-[#00E5FF]"
                style={{ fontSize: 'clamp(0.58rem, 1.3vh, 0.7rem)' }}
              >
                {s.authPrivacyNotice}
              </button>
            </div>
          </div>
        </div>
      </div>

      {showPrivacy && <PrivacyPolicyDialog onClose={() => setShowPrivacy(false)} />}
    </RetroArcadeBackdrop>
  );
};
