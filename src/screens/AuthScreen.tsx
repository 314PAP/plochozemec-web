import React, { useState } from 'react';
import { Globe, Play, ShieldCheck, User } from 'lucide-react';
import {
  PipapDevBadge,
  PrivacyPolicyDialog,
  RetroArcadeBackdrop,
} from '../components/ArcadeUiComponents';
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

  const submitName = () => {
    if (!isValidName) return;
    onEnterGame(trimmed, avatar);
  };

  useScreenKeyboard({
    onBack: showPrivacy ? () => setShowPrivacy(false) : undefined,
    onPrimary: showPrivacy ? () => setShowPrivacy(false) : submitName,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitName();
  };

  return (
    <RetroArcadeBackdrop>
      <div className="safe-area-shell flex h-full w-full items-center justify-center overflow-y-auto">
        <div className="grid w-full max-w-4xl grid-cols-1 items-center gap-6 rounded-2xl border-2 border-[#00E5FF]/70 bg-[#0D1B2A]/92 p-[clamp(1.1rem,3vh,2rem)] shadow-[0_0_40px_rgba(0,229,255,0.2)] sm:grid-cols-[auto_1fr]">
          {/* Left emblem */}
          <div className="hidden flex-col items-center gap-3 sm:flex">
            <FlatEarthEmblemSvg className="h-[clamp(7.5rem,30vh,11rem)] w-[clamp(7.5rem,30vh,11rem)] rounded-2xl border-2 border-[#FFD600]/80 shadow-[0_0_24px_rgba(255,214,0,0.25)]" />
            <PipapDevBadge />
          </div>

          {/* Right mandatory name form */}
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
                  style={{ fontSize: 'clamp(1.15rem, 3.3vh, 1.85rem)' }}
                >
                  {isEnglish ? "WHAT'S YOUR NAME?" : 'JAK SE JMENUJEŠ?'}
                </h1>
                <p
                  className="mt-1 font-body font-medium text-[#CBE8FF]"
                  style={{ fontSize: 'clamp(0.88rem, 1.45vw, 1.05rem)' }}
                >
                  {isEnglish
                    ? 'Your name is used for the online leaderboard — no login or password needed.'
                    : 'Jméno se použije v online žebříčku — žádný login ani heslo.'}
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

            {hasPendingMigration && (
              <div className="rounded-xl border border-[#FFD600]/70 bg-[#FFD600]/15 px-3 py-2 font-body text-sm font-semibold text-[#FFE875]">
                {isEnglish
                  ? 'Your existing progress is saved and will be linked to the name you enter.'
                  : 'Tvůj dosavadní postup je zachován a přiřadí se ke jménu, které teď zadáš.'}
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-2.5">
              <label
                htmlFor="player-name"
                className="font-body font-bold text-[#5CEEFF]"
                style={{ fontSize: 'clamp(0.86rem, 1.45vw, 1.02rem)' }}
              >
                {isEnglish ? 'Player name (1–24 chars)' : 'Jméno hráče (1–24 znaků)'}
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-[#00E5FF]/80" />
                <input
                  id="player-name"
                  type="text"
                  autoFocus
                  maxLength={24}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={isEnglish ? 'Your name' : 'Tvoje jméno'}
                  className="w-full rounded-xl border-2 border-[#35547A] bg-[#080E17] py-2.5 pl-11 pr-4 font-body font-bold text-[#F4F8FF] outline-none transition focus:border-[#00E5FF]"
                  style={{ fontSize: 'clamp(0.98rem, 1.9vh, 1.18rem)' }}
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                <span className="mr-1 font-body text-xs font-bold text-[#CBE8FF]">
                  {isEnglish ? 'Avatar:' : 'Avatar:'}
                </span>
                {AVATAR_OPTIONS.map((em) => (
                  <button
                    key={em}
                    type="button"
                    aria-pressed={avatar === em}
                    onClick={() => setAvatar(em)}
                    className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border-2 text-lg transition ${
                      avatar === em
                        ? 'border-[#00E5FF] bg-[#00E5FF]/22 scale-105'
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
                className="mt-1 flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-[#39E75F] bg-[#39E75F]/20 py-2.5 font-body font-extrabold text-[#7DFF9C] shadow-[0_0_16px_rgba(57,231,95,0.2)] transition hover:bg-[#39E75F]/30 disabled:cursor-not-allowed disabled:opacity-45"
                style={{ fontSize: 'clamp(0.94rem, 1.6vw, 1.12rem)' }}
              >
                <Play className="h-5 w-5 fill-current" />
                {isEnglish ? 'Play' : 'Hrát'}
              </button>
            </form>

            {savedNames.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                <span className="font-body text-xs font-bold text-[#CBE8FF]">
                  {isEnglish ? 'Saved profiles:' : 'Uložení hráči:'}
                </span>
                {savedNames.slice(0, 6).map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setName(n)}
                    className="cursor-pointer rounded-lg border border-[#35547A] bg-[#16263A] px-2.5 py-0.5 font-body text-xs font-bold text-[#D8ECFF] hover:border-[#00E5FF]"
                  >
                    {n}
                  </button>
                ))}
              </div>
            )}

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
            <div className="flex justify-end pt-0.5">
              <KeyboardHintBadge showEsc={false} />
            </div>
          </div>
        </div>
      </div>

      {showPrivacy && <PrivacyPolicyDialog onClose={() => setShowPrivacy(false)} />}
    </RetroArcadeBackdrop>
  );
};
