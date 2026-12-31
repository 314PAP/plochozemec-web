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
import { strings } from '../i18n/locale';
import { GameProgressSave } from '../types/game';

export interface SettingsScreenProps {
  save: GameProgressSave;
  isEnglish: boolean;
  onUpdateName: (name: string) => void;
  onUpdateAudio: (musicEnabled: boolean, sfxEnabled: boolean) => void;
  onUpdateVolumes: (musicVol: number, sfxVol: number) => void;
  onPreviewSfx: () => void;
  onUpdateHaptics: (enabled: boolean) => void;
  onUpdateLanguage: (code: 'cs' | 'en') => void;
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

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateName(nameInput);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  const handleExport = () => {
    const json = onExportJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `plochozemec-save-${save.playerName.toLowerCase().replace(/[^a-z0-9]/g, '_') || 'dominik'}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setExportNotice(true);
    window.setTimeout(() => setExportNotice(false), 2600);
  };

  return (
    <RetroArcadeBackdrop>
      <div className="safe-area-shell flex h-full w-full flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#2B4466] bg-[#0D1B2A]/90 px-3 py-1.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onBack}
              className="flex cursor-pointer items-center gap-1 rounded-xl border border-[#2B4466] bg-[#16263A] px-2.5 py-1 font-arcade text-[#A8E6FF] hover:border-[#00E5FF]"
              style={{ fontSize: 'clamp(0.5rem, 1.3vh, 0.65rem)' }}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {s.navBack}
            </button>
            <h1
              className="font-arcade text-[#00E5FF]"
              style={{ fontSize: 'clamp(0.68rem, 2vh, 0.98rem)' }}
            >
              {s.settingsTitle}
            </h1>
          </div>
          <PipapDevBadge />
        </div>

        <div className="flex-1 overflow-y-auto pr-1">
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {/* Player profile */}
            <div className="rounded-2xl border border-[#2B4466] bg-[#0D1B2A]/90 p-3">
              <h2 className="font-arcade text-xs text-[#FFD600]">{s.settingsPlayerSection}</h2>
              <form onSubmit={handleSaveName} className="mt-2 flex gap-2">
                <input
                  type="text"
                  maxLength={24}
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="flex-1 rounded-xl border border-[#2B4466] bg-[#080E17] px-3 py-1.5 text-sm text-[#F4F8FF] outline-none focus:border-[#00E5FF]"
                />
                <button
                  type="submit"
                  className="cursor-pointer rounded-xl border border-[#39E75F] bg-[#39E75F]/20 px-3 py-1.5 font-arcade text-[0.58rem] text-[#39E75F]"
                >
                  {savedNotice ? 'OK!' : s.settingsSaveName}
                </button>
              </form>

              <div className="mt-3 border-t border-[#2B4466]/70 pt-2.5">
                <h2 className="flex items-center gap-1.5 font-arcade text-xs text-[#00E5FF]">
                  <Globe className="h-3.5 w-3.5" />
                  {s.settingsLangSection}
                </h2>
                <p className="mt-0.5 text-xs text-[#A8E6FF]/80">{s.settingsLangDesc}</p>
                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => onUpdateLanguage('cs')}
                    className={`flex-1 cursor-pointer rounded-xl border py-1.5 font-arcade text-xs ${
                      !isEnglish
                        ? 'border-[#00E5FF] bg-[#00E5FF]/20 text-[#00E5FF]'
                        : 'border-[#2B4466] bg-[#16263A] text-[#A8E6FF]'
                    }`}
                  >
                    ČEŠTINA
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateLanguage('en')}
                    className={`flex-1 cursor-pointer rounded-xl border py-1.5 font-arcade text-xs ${
                      isEnglish
                        ? 'border-[#00E5FF] bg-[#00E5FF]/20 text-[#00E5FF]'
                        : 'border-[#2B4466] bg-[#16263A] text-[#A8E6FF]'
                    }`}
                  >
                    ENGLISH
                  </button>
                </div>
              </div>
            </div>

            {/* Audio & haptics */}
            <div className="rounded-2xl border border-[#2B4466] bg-[#0D1B2A]/90 p-3 space-y-2.5">
              <h2 className="flex items-center gap-1.5 font-arcade text-xs text-[#00E5FF]">
                <Volume2 className="h-3.5 w-3.5" />
                {s.settingsAudioSection}
              </h2>

              <div className="flex items-center justify-between text-xs">
                <span>{s.settingsMusicLabel}</span>
                <button
                  type="button"
                  onClick={() => onUpdateAudio(!save.musicEnabled, save.sfxEnabled)}
                  className={`cursor-pointer rounded-lg border px-2.5 py-0.5 font-arcade text-[0.58rem] ${
                    save.musicEnabled
                      ? 'border-[#39E75F] bg-[#39E75F]/20 text-[#39E75F]'
                      : 'border-[#2B4466] bg-[#16263A] text-[#7D97B8]'
                  }`}
                >
                  {save.musicEnabled ? 'ON' : 'OFF'}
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

              <div className="flex items-center justify-between text-xs">
                <span>{s.settingsSfxLabel}</span>
                <button
                  type="button"
                  onClick={() => onUpdateAudio(save.musicEnabled, !save.sfxEnabled)}
                  className={`cursor-pointer rounded-lg border px-2.5 py-0.5 font-arcade text-[0.58rem] ${
                    save.sfxEnabled
                      ? 'border-[#39E75F] bg-[#39E75F]/20 text-[#39E75F]'
                      : 'border-[#2B4466] bg-[#16263A] text-[#7D97B8]'
                  }`}
                >
                  {save.sfxEnabled ? 'ON' : 'OFF'}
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

              <div className="flex items-center justify-between border-t border-[#2B4466]/60 pt-2 text-xs">
                <span className="flex items-center gap-1.5">
                  <Vibrate className="h-3.5 w-3.5 text-[#D2A8FF]" />
                  {s.settingsHapticsLabel}
                </span>
                <button
                  type="button"
                  onClick={() => onUpdateHaptics(!save.hapticsEnabled)}
                  className={`cursor-pointer rounded-lg border px-2.5 py-0.5 font-arcade text-[0.58rem] ${
                    save.hapticsEnabled
                      ? 'border-[#39E75F] bg-[#39E75F]/20 text-[#39E75F]'
                      : 'border-[#2B4466] bg-[#16263A] text-[#7D97B8]'
                  }`}
                >
                  {save.hapticsEnabled ? 'ON' : 'OFF'}
                </button>
              </div>
            </div>

            {/* Backup & privacy */}
            <div className="rounded-2xl border border-[#2B4466] bg-[#0D1B2A]/90 p-3 md:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-arcade text-xs text-[#FFD600]">{s.settingsAccountSection}</h2>
                  <p className="mt-0.5 text-xs text-[#A8E6FF]/85">
                    {s.settingsSignedInAs} <strong>{save.playerName}</strong> • {s.settingsLocalModeNote}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={handleExport}
                    className="flex cursor-pointer items-center gap-1 rounded-xl border border-[#00E5FF]/60 bg-[#00E5FF]/15 px-3 py-1.5 font-arcade text-[0.55rem] text-[#00E5FF]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    {exportNotice ? 'OK!' : s.settingsExportBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowPrivacy(true)}
                    className="flex cursor-pointer items-center gap-1 rounded-xl border border-[#2B4466] bg-[#16263A] px-3 py-1.5 font-arcade text-[0.55rem] text-[#A8E6FF]"
                  >
                    <Shield className="h-3.5 w-3.5" />
                    {s.settingsPrivacyBtn}
                  </button>
                  <button
                    type="button"
                    onClick={onSwitchProfile}
                    className="flex cursor-pointer items-center gap-1 rounded-xl border border-[#FFD600]/60 bg-[#FFD600]/15 px-3 py-1.5 font-arcade text-[0.55rem] text-[#FFD600]"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    {s.settingsSignOut}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowResetConfirm(true)}
                    className="flex cursor-pointer items-center gap-1 rounded-xl border border-[#FF3D57]/70 bg-[#FF3D57]/15 px-3 py-1.5 font-arcade text-[0.55rem] text-[#FF3D57]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border-2 border-[#FF3D57] bg-[#0D1B2A] p-4 text-center">
            <h3 className="font-arcade text-sm text-[#FF3D57]">{s.settingsResetConfirmTitle}</h3>
            <p className="mt-2 text-xs text-[#D8EBFF]">{s.settingsResetConfirmBody}</p>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="flex-1 cursor-pointer rounded-xl border border-[#2B4466] bg-[#16263A] py-2 font-arcade text-xs text-[#A8E6FF]"
              >
                {s.settingsResetCancel}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowResetConfirm(false);
                  onResetProgress();
                }}
                className="flex-1 cursor-pointer rounded-xl border border-[#FF3D57] bg-[#FF3D57]/25 py-2 font-arcade text-xs text-[#FF3D57]"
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
