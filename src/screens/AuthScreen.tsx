import React, { useState } from 'react';
import { Globe, Play, ShieldCheck, User } from 'lucide-react';
import { PipapDevBadge, PrivacyPolicyDialog, RetroArcadeBackdrop } from '../components/ArcadeUiComponents';
import { FlatEarthEmblemSvg } from '../components/FlatEarthArtwork';
import { listSavedPlayerNames } from '../data/playerProfileStorage';
import { strings } from '../i18n/locale';
import { useScreenKeyboard } from './useScreenKeyboard';

const AVATAR_OPTIONS = ['🏓', '🧭', '🛡️', '⚡', '🐧', '🛸', '🧊', '👑'];

export interface AuthScreenProps {
  isEnglish: boolean;
  hasPendingMigration?: boolean;
  onToggleLanguage: () => void;
  onEnterGame: (displayName: string, avatar: string) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  isEnglish,
  hasPendingMigration = false,
  onToggleLanguage,
  onEnterGame,
}) => {
  const s = strings();
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState('🏓');
  const [showPrivacy, setShowPrivacy] = useState(false);
  const savedNames = listSavedPlayerNames();

  const trimmed = name.trim();
  const isValidName = trimmed.length >= 1 && trimmed.length <= 24;
  const submitName = () => { if (isValidName) onEnterGame(trimmed, avatar); };

  useScreenKeyboard({
    onBack: showPrivacy ? () => setShowPrivacy(false) : undefined,
    onPrimary: showPrivacy ? () => setShowPrivacy(false) : submitName,
  });

  return (
    <RetroArcadeBackdrop>
      <div className="safe-area-shell flex items-center justify-center overflow-hidden">
        <div
          className="ui-panel flex w-full max-w-2xl flex-col gap-2.5 overflow-hidden p-3.5 sm:grid sm:grid-cols-[auto_1fr] sm:items-center sm:gap-5 sm:p-5"
          style={{ width: 'min(42rem, calc(100vw - 16px))', maxHeight: 'calc(100dvh - 16px)' }}
        >
          <div className="hide-short-land hide-mobile-port flex flex-col items-center gap-2">
            <FlatEarthEmblemSvg className="h-[clamp(5.4rem,22vh,8.4rem)] w-[clamp(5.4rem,22vh,8.4rem)] rounded-2xl border-2 border-[#FFD600]/75" />
            <PipapDevBadge />
          </div>

          <div className="flex flex-col gap-2.5 overflow-hidden">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h1
                  className="font-arcade leading-tight text-[#F4F8FF]"
                  style={{ fontSize: 'clamp(1rem, 2.8vw, 1.5rem)' }}
                >
                  {isEnglish ? "WHAT'S YOUR NAME?" : 'JAK SE JMENUJEŠ?'}
                </h1>
                <p className="mt-1 font-body text-[15px] leading-snug text-[#CBE8FF]">
                  {isEnglish
                    ? 'Used for the online leaderboard — no password.'
                    : 'Pro online žebříček — bez loginu a hesla.'}
                </p>
              </div>
              <button
                type="button"
                onClick={onToggleLanguage}
                className="flex min-h-[48px] shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border-2 border-[#00E5FF]/65 bg-[#16263A] px-3 font-body text-[15px] font-extrabold text-[#5CEEFF] hover:bg-[#00E5FF]/20"
              >
                <Globe className="h-4 w-4" />
                {isEnglish ? 'EN' : 'CS'}
              </button>
            </div>

            {hasPendingMigration && (
              <div className="rounded-xl border border-[#FFD600]/70 bg-[#FFD600]/15 px-3 py-1.5 font-body text-[14px] font-semibold text-[#FFE875]">
                {isEnglish
                  ? 'Saved progress will link to this name.'
                  : 'Tvůj dosavadní postup se přiřadí k tomuto jménu.'}
              </div>
            )}

            <form
              onSubmit={(e) => { e.preventDefault(); submitName(); }}
              className="flex flex-col gap-2.5"
            >
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-[#00E5FF]/85" />
                <input
                  id="player-name"
                  type="text"
                  autoFocus
                  maxLength={24}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={isEnglish ? 'Your name' : 'Tvoje jméno'}
                  className="min-h-[56px] w-full rounded-xl border-2 border-[#35547A] bg-[#080E17] pl-11 pr-3 font-body text-[18px] font-bold text-[#F4F8FF] outline-none focus:border-[#00E5FF]"
                />
              </div>

              <div className="grid grid-cols-8 gap-1">
                {AVATAR_OPTIONS.map((em) => (
                  <button
                    key={em}
                    type="button"
                    aria-pressed={avatar === em}
                    onClick={() => setAvatar(em)}
                    className={`flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-xl border-2 text-[20px] transition ${
                      avatar === em
                        ? 'border-[#00E5FF] bg-[#00E5FF]/24'
                        : 'border-[#35547A] bg-[#16263A] hover:border-[#00E5FF]'
                    }`}
                  >
                    {em}
                  </button>
                ))}
              </div>

              <button
                type="submit"
                disabled={!isValidName}
                className="flex min-h-[56px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-[#39E75F] bg-[#39E75F]/24 font-body text-[18px] font-extrabold text-[#7DFF9C] transition hover:bg-[#39E75F]/34 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Play className="h-5 w-5 fill-current" />
                {isEnglish ? 'Play' : 'Hrát'}
              </button>
            </form>

            {savedNames.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-body text-[13px] font-semibold text-[#CBE8FF]">
                  {isEnglish ? 'Saved:' : 'Uložení:'}
                </span>
                {savedNames.slice(0, 4).map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setName(n)}
                    className="min-h-[40px] cursor-pointer rounded-lg border border-[#35547A] bg-[#16263A] px-2.5 font-body text-[14px] font-bold text-[#D8ECFF] hover:border-[#00E5FF]"
                  >
                    {n}
                  </button>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 font-body text-[13px] text-[#CBE8FF]">
              <span className="flex items-center gap-1">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#39E75F]" />
                {isEnglish ? 'Local progress' : 'Lokální uložení'}
              </span>
              <button
                type="button"
                onClick={() => setShowPrivacy(true)}
                className="cursor-pointer font-semibold underline decoration-[#00E5FF]/60 underline-offset-2 hover:text-[#5CEEFF]"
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
