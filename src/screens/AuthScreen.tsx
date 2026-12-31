import React, { useState } from 'react';
import { Globe, Play, ShieldCheck, User } from 'lucide-react';
import {
  PipapDevBadge,
  PrivacyPolicyDialog,
  RetroArcadeBackdrop,
} from '../components/ArcadeUiComponents';
import { FlatEarthEmblemSvg } from '../components/FlatEarthArtwork';
import { strings } from '../i18n/locale';
import { KeyboardHintBadge, useScreenKeyboard } from './useScreenKeyboard';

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

  useScreenKeyboard({
    onBack: showPrivacy ? () => setShowPrivacy(false) : undefined,
    onPrimary: showPrivacy
      ? () => setShowPrivacy(false)
      : () => onEnterGame(name.trim() || 'Dominik', false),
  });

  const handleNamedEnter = (e: React.FormEvent) => {
    e.preventDefault();
    onEnterGame(name.trim() || 'Dominik', false);
  };

  return (
    <RetroArcadeBackdrop>
      <div className="safe-area-shell flex h-full w-full items-center justify-center">
        <div className="grid w-full max-w-4xl grid-cols-1 items-center gap-6 rounded-2xl border-2 border-[#00E5FF]/70 bg-[#0D1B2A]/92 p-[clamp(1.1rem,3vh,2rem)] shadow-[0_0_40px_rgba(0,229,255,0.2)] sm:grid-cols-[auto_1fr]">
          {/* Left emblem */}
          <div className="hidden flex-col items-center gap-3 sm:flex">
            <FlatEarthEmblemSvg className="h-[clamp(7.5rem,30vh,11rem)] w-[clamp(7.5rem,30vh,11rem)] rounded-2xl border-2 border-[#FFD600]/80 shadow-[0_0_24px_rgba(255,214,0,0.25)]" />
            <PipapDevBadge />
          </div>

          {/* Right form */}
          <div className="flex flex-col gap-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className="font-body font-bold text-[#FFE875]"
                    style={{ fontSize: 'clamp(0.78rem, 1.3vw, 0.92rem)' }}
                  >
                    {s.authBadge}
                  </span>
                  <div className="sm:hidden">
                    <PipapDevBadge />
                  </div>
                </div>
                <h1
                  className="mt-1 font-arcade text-[#F4F8FF] tracking-wide"
                  style={{ fontSize: 'clamp(1.25rem, 3.8vh, 2rem)' }}
                >
                  {s.appName.toUpperCase()}
                </h1>
                <p
                  className="mt-1 font-body font-medium text-[#CBE8FF]"
                  style={{ fontSize: 'clamp(0.9rem, 1.6vw, 1.1rem)' }}
                >
                  {s.authTagline}
                </p>
              </div>
              <button
                type="button"
                onClick={onToggleLanguage}
                className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border-2 border-[#00E5FF]/60 bg-[#16263A] px-3 py-1.5 font-body font-bold text-[#5CEEFF] hover:bg-[#00E5FF]/15"
                style={{ fontSize: 'clamp(0.84rem, 1.4vw, 1rem)' }}
              >
                <Globe className="h-4 w-4" />
                {isEnglish ? 'EN' : 'CS'}
              </button>
            </div>

            <form onSubmit={handleNamedEnter} className="flex flex-col gap-2.5">
              <label
                htmlFor="player-name"
                className="font-body font-bold text-[#5CEEFF]"
                style={{ fontSize: 'clamp(0.86rem, 1.45vw, 1.02rem)' }}
              >
                {s.authPlayerNameLabel}
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-[#00E5FF]/80" />
                <input
                  id="player-name"
                  type="text"
                  maxLength={24}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Dominik"
                  className="w-full rounded-xl border-2 border-[#35547A] bg-[#080E17] py-2.5 pl-11 pr-4 font-body font-bold text-[#F4F8FF] outline-none transition focus:border-[#00E5FF]"
                  style={{ fontSize: 'clamp(0.98rem, 1.9vh, 1.18rem)' }}
                />
              </div>

              <div className="mt-1 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <button
                  type="submit"
                  className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-[#39E75F] bg-[#39E75F]/20 py-2.5 font-body font-extrabold text-[#7DFF9C] shadow-[0_0_16px_rgba(57,231,95,0.2)] hover:bg-[#39E75F]/30"
                  style={{ fontSize: 'clamp(0.9rem, 1.5vw, 1.08rem)' }}
                >
                  <Play className="h-5 w-5 fill-current" />
                  {s.authGoogleSignIn}
                </button>
                <button
                  type="button"
                  onClick={() => onEnterGame(isEnglish ? 'Flat Guest' : 'Plochý Host', true)}
                  className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 border-[#35547A] bg-[#16263A] py-2.5 font-body font-bold text-[#D8ECFF] hover:border-[#00E5FF] hover:text-white"
                  style={{ fontSize: 'clamp(0.88rem, 1.45vw, 1.04rem)' }}
                >
                  {s.authPlayLocal}
                </button>
              </div>
            </form>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 font-body text-[#CBE8FF]">
              <span
                className="flex items-center gap-1.5"
                style={{ fontSize: 'clamp(0.8rem, 1.3vw, 0.94rem)' }}
              >
                <ShieldCheck className="h-4 w-4 text-[#39E75F]" />
                {s.authSecurityNote}
              </span>
              <button
                type="button"
                onClick={() => setShowPrivacy(true)}
                className="cursor-pointer font-semibold underline decoration-[#00E5FF]/70 underline-offset-2 hover:text-[#5CEEFF]"
                style={{ fontSize: 'clamp(0.8rem, 1.3vw, 0.94rem)' }}
              >
                {s.authPrivacyNotice}
              </button>
            </div>
            <div className="pt-1 flex justify-end">
              <KeyboardHintBadge showEsc={false} />
            </div>
          </div>
        </div>
      </div>

      {showPrivacy && <PrivacyPolicyDialog onClose={() => setShowPrivacy(false)} />}
    </RetroArcadeBackdrop>
  );
};
