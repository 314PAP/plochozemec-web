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
      <div className="fluid-shell items-center">
        <div
          className="fluid-panel fluid-auth-panel mx-auto w-full"
          style={{ width: 'min(44rem, 100%)' }}
        >
          <div className="fluid-decor-opt hide-mobile-port flex shrink-0 flex-col items-center" style={{ gap: 'var(--ui-gap-sm)' }}>
            <div style={{ width: 'var(--ui-emblem)', height: 'var(--ui-emblem)' }}>
              <FlatEarthEmblemSvg className="h-full w-full rounded-2xl border-2 border-[#FFD600]/75" />
            </div>
            <PipapDevBadge />
          </div>

          <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 'var(--ui-gap)' }}>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h1 className="py-0.5 font-arcade leading-normal text-[#F4F8FF]" style={{ fontSize: 'var(--ui-text-lg)' }}>
                  {isEnglish ? "WHAT'S YOUR NAME?" : 'JAK SE JMENUJEŠ?'}
                </h1>
                <p className="fluid-sub-opt mt-0.5 font-body leading-snug text-[#CBE8FF]" style={{ fontSize: 'var(--ui-text-sm)' }}>
                  {isEnglish ? 'For the online leaderboard — no password.' : 'Pro online žebříček — bez loginu a hesla.'}
                </p>
              </div>
              <button
                type="button"
                onClick={onToggleLanguage}
                className="fluid-btn-sm flex shrink-0 cursor-pointer items-center border-2 border-[#00E5FF]/65 bg-[#16263A] font-body font-extrabold text-[#5CEEFF] hover:bg-[#00E5FF]/20"
              >
                <Globe className="fluid-icon-sm" />
                <span>{isEnglish ? 'EN' : 'CS'}</span>
              </button>
            </div>

            {hasPendingMigration && (
              <div
                className="rounded-xl border border-[#FFD600]/70 bg-[#FFD600]/15 font-body font-semibold text-[#FFE875]"
                style={{ padding: 'var(--ui-pad-sm)', fontSize: 'var(--ui-text-xs)' }}
              >
                {isEnglish ? 'Saved progress will link to this name.' : 'Tvůj postup se přiřadí k tomuto jménu.'}
              </div>
            )}

            <form onSubmit={(e) => { e.preventDefault(); submitName(); }} className="flex flex-col" style={{ gap: 'var(--ui-gap-sm)' }}>
              <div className="auth-form-row flex flex-col" style={{ gap: 'var(--ui-gap-sm)' }}>
                <div className="relative">
                  <User className="fluid-icon-sm pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#00E5FF]/85" />
                  <input
                    id="player-name"
                    type="text"
                    autoFocus
                    maxLength={24}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={isEnglish ? 'Your name' : 'Tvoje jméno'}
                    className="fluid-btn w-full border-2 border-[#35547A] bg-[#080E17] font-body font-bold text-[#F4F8FF] outline-none focus:border-[#00E5FF]"
                    style={{ paddingLeft: 'clamp(1.75rem, 3.6dvw, 2.75rem)' }}
                  />
                </div>

                <button
                  type="submit"
                  disabled={!isValidName}
                  className="fluid-btn-lg flex w-full cursor-pointer items-center justify-center border-2 border-[#39E75F] bg-[#39E75F]/24 font-body font-extrabold text-[#7DFF9C] transition hover:bg-[#39E75F]/34 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <Play className="fluid-icon fill-current" />
                  <span>{isEnglish ? 'Play' : 'Hrát'}</span>
                </button>
              </div>

              <div className="auth-avatar-row grid grid-cols-8" style={{ gap: 'clamp(2px, 0.5dvw, 6px)' }}>
                {AVATAR_OPTIONS.map((em) => (
                  <button
                    key={em}
                    type="button"
                    aria-pressed={avatar === em}
                    onClick={() => setAvatar(em)}
                    className={`flex w-full cursor-pointer items-center justify-center rounded-xl border-2 transition ${
                      avatar === em ? 'border-[#00E5FF] bg-[#00E5FF]/24' : 'border-[#35547A] bg-[#16263A] hover:border-[#00E5FF]'
                    }`}
                    style={{ height: 'var(--ui-btn-h-sm)', fontSize: 'var(--ui-text-md)' }}
                  >
                    {em}
                  </button>
                ))}
              </div>
            </form>

            {savedNames.length > 0 && (
              <div className="flex flex-wrap items-center" style={{ gap: 'var(--ui-gap-sm)' }}>
                <span className="font-body font-semibold text-[#CBE8FF]" style={{ fontSize: 'var(--ui-text-xs)' }}>
                  {isEnglish ? 'Saved:' : 'Uložení:'}
                </span>
                {savedNames.slice(0, 4).map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setName(n)}
                    className="auth-saved-chip cursor-pointer rounded-lg border border-[#35547A] bg-[#16263A] px-2 font-body font-bold text-[#D8ECFF] hover:border-[#00E5FF]"
                    style={{ minHeight: 'clamp(28px, 5dvh, 36px)', fontSize: 'var(--ui-text-xs)' }}
                  >
                    {n}
                  </button>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 font-body text-[#CBE8FF]" style={{ fontSize: 'var(--ui-text-xs)' }}>
              <span className="flex items-center gap-1">
                <ShieldCheck className="fluid-icon-sm text-[#39E75F]" />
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
