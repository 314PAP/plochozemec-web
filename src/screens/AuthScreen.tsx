import React, { useState } from 'react';
import { Globe, Play, ShieldCheck, User } from 'lucide-react';
import { PipapDevBadge, PrivacyPolicyDialog, RetroArcadeBackdrop } from '../components/ArcadeUiComponents';
import { FlatEarthEmblemSvg } from '../components/FlatEarthArtwork';
import { listSavedPlayerNames } from '../data/playerProfileStorage';
import { strings } from '../i18n/locale';
import { KeyboardHintBadge, useScreenKeyboard } from './useScreenKeyboard';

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
      <div className="safe-area-shell flex items-center justify-center">
        <div
          className="ui-panel flex max-h-full w-full max-w-2xl flex-col overflow-hidden p-3.5 sm:grid sm:grid-cols-[auto_1fr] sm:items-center sm:gap-4 sm:p-5"
          style={{ width: 'min(42rem, calc(100vw - 20px))' }}
        >
          {/* Compact emblem: hidden on short phone landscape & narrow portrait to keep form front & center */}
          <div className="hide-short-land hide-mobile-port flex flex-col items-center gap-2">
            <FlatEarthEmblemSvg className="h-[clamp(5.2rem,22vh,8.2rem)] w-[clamp(5.2rem,22vh,8.2rem)] rounded-2xl border-2 border-[#FFD600]/75" />
            <PipapDevBadge />
          </div>

          <div className="ui-scroll flex flex-col gap-2">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <PipapDevBadge className="sm:hidden" />
                  <span className="hide-short-land hidden font-body text-xs font-bold text-[#FFE875] sm:inline">
                    {isEnglish ? 'Online leaderboard' : 'Online žebříček'}
                  </span>
                </div>
                <h1
                  className="mt-0.5 font-arcade leading-tight text-[#F4F8FF]"
                  style={{ fontSize: 'clamp(1rem, 2.8vw, 1.55rem)' }}
                >
                  {isEnglish ? "WHAT'S YOUR NAME?" : 'JAK SE JMENUJEŠ?'}
                </h1>
                <p className="mt-0.5 font-body text-[13px] leading-snug text-[#CBE8FF]">
                  {isEnglish
                    ? 'For the leaderboard — no login or password.'
                    : 'Pro online žebříček — bez loginu a hesla.'}
                </p>
              </div>
              <button
                type="button"
                onClick={onToggleLanguage}
                className="ui-btn-min flex shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-[#00E5FF]/60 bg-[#16263A] px-2.5 text-sm font-bold text-[#5CEEFF] hover:bg-[#00E5FF]/15"
              >
                <Globe className="h-4 w-4" />
                {isEnglish ? 'EN' : 'CS'}
              </button>
            </div>

            {hasPendingMigration && (
              <div className="rounded-lg border border-[#FFD600]/70 bg-[#FFD600]/15 px-2.5 py-1.5 font-body text-[13px] font-semibold text-[#FFE875]">
                {isEnglish
                  ? 'Saved progress will link to this name.'
                  : 'Tvůj dosavadní postup se přiřadí k tomuto jménu.'}
              </div>
            )}

            <form
              onSubmit={(e) => { e.preventDefault(); submitName(); }}
              className="flex flex-col gap-2"
            >
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#00E5FF]/80" />
                <input
                  id="player-name"
                  type="text"
                  autoFocus
                  maxLength={24}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={isEnglish ? 'Your name' : 'Tvoje jméno'}
                  className="ui-btn-min w-full rounded-xl border-2 border-[#35547A] bg-[#080E17] pl-9 pr-3 font-body text-[15px] font-bold text-[#F4F8FF] outline-none focus:border-[#00E5FF]"
                />
              </div>

              <div className="grid grid-cols-8 gap-1">
                {AVATAR_OPTIONS.map((em) => (
                  <button
                    key={em}
                    type="button"
                    aria-pressed={avatar === em}
                    onClick={() => setAvatar(em)}
                    className={`flex h-9 w-full cursor-pointer items-center justify-center rounded-lg border text-base transition ${
                      avatar === em
                        ? 'border-[#00E5FF] bg-[#00E5FF]/22'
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
                className="ui-btn-min flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-[#39E75F] bg-[#39E75F]/20 font-body text-[15px] font-extrabold text-[#7DFF9C] transition hover:bg-[#39E75F]/30 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Play className="h-4 w-4 fill-current" />
                {isEnglish ? 'Play' : 'Hrát'}
              </button>
            </form>

            {savedNames.length > 0 && (
              <div className="flex flex-wrap items-center gap-1">
                <span className="font-body text-xs font-semibold text-[#CBE8FF]">
                  {isEnglish ? 'Saved:' : 'Uložení:'}
                </span>
                {savedNames.slice(0, 6).map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setName(n)}
                    className="min-h-[34px] cursor-pointer rounded-lg border border-[#35547A] bg-[#16263A] px-2 font-body text-xs font-bold text-[#D8ECFF] hover:border-[#00E5FF]"
                  >
                    {n}
                  </button>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 font-body text-xs text-[#CBE8FF]">
              <span className="flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#39E75F]" />
                {isEnglish ? 'Local progress' : 'Lokální uložení'}
              </span>
              <button
                type="button"
                onClick={() => setShowPrivacy(true)}
                className="cursor-pointer font-semibold underline decoration-[#00E5FF]/60 underline-offset-2 hover:text-[#5CEEFF]"
              >
                {s.authPrivacyNotice}
              </button>
              <KeyboardHintBadge showEsc={false} className="hidden lg:inline-flex" />
            </div>
          </div>
        </div>
      </div>

      {showPrivacy && <PrivacyPolicyDialog onClose={() => setShowPrivacy(false)} />}
    </RetroArcadeBackdrop>
  );
};
