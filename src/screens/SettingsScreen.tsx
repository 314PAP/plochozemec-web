import React, { useState } from 'react';
import {
  ArrowLeft,
  Download,
  Globe,
  LogOut,
  Shield,
  Trash2,
  Vibrate,
  Volume2,
} from 'lucide-react';
import {
  PipapDevBadge,
  PrivacyPolicyDialog,
  RetroArcadeBackdrop,
} from '../components/ArcadeUiComponents';
import { UiThemeSelector } from '../components/UiThemeSelector';
import { strings } from '../i18n/locale';
import { getReadingSpeedLabel, READING_SPEED_OPTIONS } from '../game/engine/subtitleTiming';
import { GameplayMessagesMode, GameProgressSave, ReadingSpeed, UiThemeId } from '../types/game';
import { KeyboardHintBadge, useScreenKeyboard } from './useScreenKeyboard';

export interface SettingsScreenProps {
  save: GameProgressSave;
  isEnglish: boolean;
  onUpdateName: (name: string) => void;
  onUpdateAudio: (musicEnabled: boolean, sfxEnabled: boolean) => void;
  onUpdateVolumes: (musicVol: number, sfxVol: number) => void;
  onPreviewSfx: () => void;
  onUpdateHaptics: (enabled: boolean) => void;
  onUpdateLanguage: (code: 'cs' | 'en') => void;
  onUpdateReadingSpeed: (speed: ReadingSpeed) => void;
  onUpdateGameplayMessagesMode: (mode: GameplayMessagesMode) => void;
  onUpdateUiTheme: (theme: UiThemeId) => void;
  onExportJson: () => string;
  onResetProgress: () => void;
  onSwitchProfile: () => void;
  onBack: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  save,
  isEnglish,
  onUpdateName,
  onUpdateAudio,
  onUpdateVolumes,
  onPreviewSfx,
  onUpdateHaptics,
  onUpdateLanguage,
  onUpdateReadingSpeed,
  onUpdateGameplayMessagesMode,
  onUpdateUiTheme,
  onExportJson,
  onResetProgress,
  onSwitchProfile,
  onBack,
}) => {
  const s = strings();
  const [nameInput, setNameInput] = useState(save.playerName);
  const [savedNotice, setSavedNotice] = useState(false);
  const [exportNotice, setExportNotice] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  useScreenKeyboard({
    onBack: () => {
      if (showResetConfirm) setShowResetConfirm(false);
      else if (showPrivacy) setShowPrivacy(false);
      else onBack();
    },
  });

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = nameInput.trim();
    if (!clean) return;
    onUpdateName(clean);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  const handleExport = () => {
    const json = onExportJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `plochozemec-save-${save.playerName.toLowerCase().replace(/[^a-z0-9]/g, '_') || 'player'}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setExportNotice(true);
    window.setTimeout(() => setExportNotice(false), 2600);
  };

  return (
    <RetroArcadeBackdrop>
      <div className="safe-area-shell flex h-full w-full flex-col gap-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#35547A] bg-[#0D1B2A]/92 px-3.5 py-2">
          <div className="flex items-center gap-2.5">
            <button type="button" onClick={onBack} className="flex cursor-pointer items-center gap-1.5 rounded-xl border-2 border-[#35547A] bg-[#16263A] px-3 py-1.5 font-body font-bold text-[#D8ECFF] hover:border-[#00E5FF]" style={{ fontSize: 'clamp(0.84rem, 1.4vw, 1rem)' }}>
              <ArrowLeft className="h-4 w-4" />
              {s.navBack}
            </button>
            <h1 className="font-arcade text-[#5CEEFF]" style={{ fontSize: 'clamp(1rem, 2.3vw, 1.38rem)' }}>{s.settingsTitle}</h1>
          </div>
          <div className="flex items-center gap-2"><KeyboardHintBadge className="hidden lg:inline-flex" /><PipapDevBadge /></div>
        </div>

        <div className="flex-1 overflow-y-auto pr-1">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <UiThemeSelector value={save.uiTheme ?? 'classic'} isEnglish={isEnglish} onChange={onUpdateUiTheme} />
            {/* Player profile */}
            <div className="rounded-2xl border-2 border-[#35547A] bg-[#0D1B2A]/92 p-4">
              <h2
                className="font-body font-extrabold text-[#FFE875]"
                style={{ fontSize: 'clamp(1rem, 1.7vw, 1.2rem)' }}
              >
                {isEnglish ? 'Change name / Switch player' : 'Změnit jméno / Přepnout hráče'}
              </h2>
              <form onSubmit={handleSaveName} className="mt-2.5 flex gap-2">
                <input
                  type="text"
                  maxLength={24}
                  value={nameInput}
                  placeholder={isEnglish ? 'Your name' : 'Tvoje jméno'}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="flex-1 rounded-xl border-2 border-[#35547A] bg-[#080E17] px-3.5 py-2 font-body font-semibold text-[#F4F8FF] outline-none focus:border-[#00E5FF]"
                  style={{ fontSize: 'clamp(0.92rem, 1.5vw, 1.08rem)' }}
                />
                <button
                  type="submit"
                  disabled={!nameInput.trim()}
                  className="cursor-pointer rounded-xl border-2 border-[#39E75F] bg-[#39E75F]/20 px-4 py-2 font-body font-bold text-[#7DFF9C] whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-45"
                  style={{ fontSize: 'clamp(0.86rem, 1.4vw, 1rem)' }}
                >
                  {savedNotice ? 'OK!' : isEnglish ? 'Switch' : 'Přepnout'}
                </button>
              </form>

              <div className="mt-4 border-t border-[#2B4466] pt-3.5">
                <h2
                  className="flex items-center gap-2 font-body font-extrabold text-[#5CEEFF]"
                  style={{ fontSize: 'clamp(1rem, 1.7vw, 1.2rem)' }}
                >
                  <Globe className="h-5 w-5" />
                  {s.settingsLangSection}
                </h2>
                <p
                  className="mt-1 font-body text-[#CBE8FF]"
                  style={{ fontSize: 'clamp(0.84rem, 1.35vw, 0.98rem)' }}
                >
                  {s.settingsLangDesc}
                </p>
                <div className="mt-2.5 flex gap-2.5">
                  <button
                    type="button"
                    onClick={() => onUpdateLanguage('cs')}
                    className={`flex-1 cursor-pointer rounded-xl border-2 py-2 font-body font-bold ${
                      !isEnglish
                        ? 'border-[#00E5FF] bg-[#00E5FF]/20 text-[#5CEEFF]'
                        : 'border-[#35547A] bg-[#16263A] text-[#D8ECFF]'
                    }`}
                    style={{ fontSize: 'clamp(0.88rem, 1.45vw, 1.02rem)' }}
                  >
                    ČEŠTINA
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateLanguage('en')}
                    className={`flex-1 cursor-pointer rounded-xl border-2 py-2 font-body font-bold ${
                      isEnglish
                        ? 'border-[#00E5FF] bg-[#00E5FF]/20 text-[#5CEEFF]'
                        : 'border-[#35547A] bg-[#16263A] text-[#D8ECFF]'
                    }`}
                    style={{ fontSize: 'clamp(0.88rem, 1.45vw, 1.02rem)' }}
                  >
                    ENGLISH
                  </button>
                </div>

                <div className="mt-3.5 border-t border-[#2B4466] pt-3">
                  <div
                    className="font-body font-bold text-[#FFE875]"
                    style={{ fontSize: 'clamp(0.88rem, 1.45vw, 1.04rem)' }}
                  >
                    {isEnglish ? 'Subtitle reading speed' : 'Rychlost titulků'}
                  </div>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {READING_SPEED_OPTIONS.map((opt) => {
                      const active = (save.readingSpeed ?? 'normal') === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => onUpdateReadingSpeed(opt)}
                          className={`btn-press cursor-pointer rounded-xl border-2 py-1.5 font-body font-bold ${
                            active
                              ? 'border-[#FFD600] bg-[#FFD600]/22 text-[#FFE875]'
                              : 'border-[#35547A] bg-[#16263A] text-[#D8ECFF]'
                          }`}
                          style={{ fontSize: 'clamp(0.82rem, 1.35vw, 0.96rem)' }}
                        >
                          {getReadingSpeedLabel(opt, isEnglish)}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-3 border-t border-[#2B4466] pt-3">
                  <div className="font-body font-bold text-[#5CEEFF]" style={{ fontSize: 'clamp(0.88rem, 1.45vw, 1.04rem)' }}>
                    {isEnglish ? 'In-game messages' : 'Hlášky ve hře'}
                  </div>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: 'off', cz: 'Vypnuto', en: 'Off' },
                        { id: 'minimal', cz: 'Malé', en: 'Minimal' },
                        { id: 'menu', cz: 'V menu', en: 'In menu' },
                      ] as const
                    ).map((opt) => {
                      const active = (save.gameplayMessagesMode ?? 'menu') === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => onUpdateGameplayMessagesMode(opt.id)}
                          className={`btn-press cursor-pointer rounded-xl border-2 py-1.5 font-body font-bold ${
                            active
                              ? 'border-[#00E5FF] bg-[#00E5FF]/22 text-[#7CEEFF]'
                              : 'border-[#35547A] bg-[#16263A] text-[#D8ECFF]'
                          }`}
                          style={{ fontSize: 'clamp(0.82rem, 1.35vw, 0.96rem)' }}
                        >
                          {isEnglish ? opt.en : opt.cz}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Audio & haptics */}
            <div className="rounded-2xl border-2 border-[#35547A] bg-[#0D1B2A]/92 p-4 space-y-3">
              <h2
                className="flex items-center gap-2 font-body font-extrabold text-[#5CEEFF]"
                style={{ fontSize: 'clamp(1rem, 1.7vw, 1.2rem)' }}
              >
                <Volume2 className="h-5 w-5" />
                {s.settingsAudioSection}
              </h2>

              <div className="flex items-center justify-between font-body font-bold text-[#E6F2FF]">
                <span style={{ fontSize: 'clamp(0.88rem, 1.45vw, 1.04rem)' }}>
                  {s.settingsMusicLabel} · {Math.round(save.musicVolume * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => onUpdateAudio(!save.musicEnabled, save.sfxEnabled)}
                  className={`cursor-pointer rounded-lg border-2 px-3 py-1 font-body text-sm font-bold ${
                    save.musicEnabled
                      ? 'border-[#39E75F] bg-[#39E75F]/20 text-[#7DFF9C]'
                      : 'border-[#35547A] bg-[#16263A] text-[#9BB2CE]'
                  }`}
                >
                  {save.musicEnabled ? (isEnglish ? 'ON' : 'ZAP') : (isEnglish ? 'OFF' : 'VYP')}
                </button>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={save.musicVolume}
                onChange={(e) => onUpdateVolumes(Number(e.target.value), save.sfxVolume)}
                className="w-full accent-[#00E5FF]"
              />

              <div className="flex items-center justify-between font-body font-bold text-[#E6F2FF]">
                <span style={{ fontSize: 'clamp(0.88rem, 1.45vw, 1.04rem)' }}>
                  {s.settingsSfxLabel} · {Math.round(save.sfxVolume * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => onUpdateAudio(save.musicEnabled, !save.sfxEnabled)}
                  className={`cursor-pointer rounded-lg border-2 px-3 py-1 font-body text-sm font-bold ${
                    save.sfxEnabled
                      ? 'border-[#39E75F] bg-[#39E75F]/20 text-[#7DFF9C]'
                      : 'border-[#35547A] bg-[#16263A] text-[#9BB2CE]'
                  }`}
                >
                  {save.sfxEnabled ? (isEnglish ? 'ON' : 'ZAP') : (isEnglish ? 'OFF' : 'VYP')}
                </button>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={save.sfxVolume}
                onChange={(e) => onUpdateVolumes(save.musicVolume, Number(e.target.value))}
                onMouseUp={onPreviewSfx}
                onTouchEnd={onPreviewSfx}
                className="w-full accent-[#FFD600]"
              />

              <div className="flex items-center justify-between border-t border-[#2B4466] pt-3 font-body font-bold text-[#E6F2FF]">
                <span
                  className="flex items-center gap-2"
                  style={{ fontSize: 'clamp(0.88rem, 1.45vw, 1.04rem)' }}
                >
                  <Vibrate className="h-5 w-5 text-[#E0BDFF]" />
                  {s.settingsHapticsLabel}
                </span>
                <button
                  type="button"
                  onClick={() => onUpdateHaptics(!save.hapticsEnabled)}
                  className={`cursor-pointer rounded-lg border-2 px-3 py-1 font-body text-sm font-bold ${
                    save.hapticsEnabled
                      ? 'border-[#39E75F] bg-[#39E75F]/20 text-[#7DFF9C]'
                      : 'border-[#35547A] bg-[#16263A] text-[#9BB2CE]'
                  }`}
                >
                  {save.hapticsEnabled ? (isEnglish ? 'ON' : 'ZAP') : (isEnglish ? 'OFF' : 'VYP')}
                </button>
              </div>
            </div>

            {/* Backup & privacy */}
            <div className="rounded-2xl border-2 border-[#35547A] bg-[#0D1B2A]/92 p-4 md:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2
                    className="font-body font-extrabold text-[#FFE875]"
                    style={{ fontSize: 'clamp(1rem, 1.7vw, 1.2rem)' }}
                  >
                    {s.settingsAccountSection}
                  </h2>
                  <p
                    className="mt-0.5 font-body text-[#CBE8FF]"
                    style={{ fontSize: 'clamp(0.84rem, 1.35vw, 0.98rem)' }}
                  >
                    {s.settingsSignedInAs} <strong>{save.playerName}</strong> · {s.settingsLocalModeNote}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleExport}
                    className="flex cursor-pointer items-center gap-1.5 rounded-xl border-2 border-[#00E5FF]/65 bg-[#00E5FF]/15 px-3.5 py-2 font-body text-sm font-bold text-[#5CEEFF]"
                  >
                    <Download className="h-4 w-4" />
                    {exportNotice ? 'OK!' : s.settingsExportBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowPrivacy(true)}
                    className="flex cursor-pointer items-center gap-1.5 rounded-xl border-2 border-[#35547A] bg-[#16263A] px-3.5 py-2 font-body text-sm font-bold text-[#D8ECFF]"
                  >
                    <Shield className="h-4 w-4" />
                    {s.settingsPrivacyBtn}
                  </button>
                  <button
                    type="button"
                    onClick={onSwitchProfile}
                    className="flex cursor-pointer items-center gap-1.5 rounded-xl border-2 border-[#FFD600]/65 bg-[#FFD600]/15 px-3.5 py-2 font-body text-sm font-bold text-[#FFE875]"
                  >
                    <LogOut className="h-4 w-4" />
                    {s.settingsSignOut}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowResetConfirm(true)}
                    className="flex cursor-pointer items-center gap-1.5 rounded-xl border-2 border-[#FF3D57]/75 bg-[#FF3D57]/15 px-3.5 py-2 font-body text-sm font-bold text-[#FF8A9B]"
                  >
                    <Trash2 className="h-4 w-4" />
                    {s.settingsResetBtn}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showPrivacy && <PrivacyPolicyDialog onClose={() => setShowPrivacy(false)} />}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border-2 border-[#FF3D57] bg-[#0D1B2A] p-5 text-center">
            <h3 className="font-arcade text-base text-[#FF5C75]">{s.settingsResetConfirmTitle}</h3>
            <p className="mt-2.5 font-body text-base text-[#E6F2FF]">{s.settingsResetConfirmBody}</p>
            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="flex-1 cursor-pointer rounded-xl border-2 border-[#35547A] bg-[#16263A] py-2.5 font-body font-bold text-[#D8ECFF]"
              >
                {s.settingsResetCancel}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowResetConfirm(false);
                  onResetProgress();
                }}
                className="flex-1 cursor-pointer rounded-xl border-2 border-[#FF3D57] bg-[#FF3D57]/25 py-2.5 font-body font-bold text-[#FF8A9B]"
              >
                {s.settingsResetConfirmYes}
              </button>
            </div>
          </div>
        </div>
      )}
    </RetroArcadeBackdrop>
  );
};
