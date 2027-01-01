import React, { useState } from 'react';
import { ArrowLeft, SlidersHorizontal, User, Volume2 } from 'lucide-react';
import { PrivacyPolicyDialog, RetroArcadeBackdrop } from '../components/ArcadeUiComponents';
import { PipapDevFacebookCard } from '../components/PipapDevFacebookCard';
import {
  SettingsAudioTab,
  SettingsGameTab,
  SettingsProfileTab,
  SettingsTabId,
} from '../components/SettingsTabPanels';
import { strings } from '../i18n/locale';
import { GameplayMessagesMode, GameProgressSave, ReadingSpeed, UiThemeId } from '../types/game';
import { useScreenKeyboard } from './useScreenKeyboard';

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
  onResetProgress,
  onSwitchProfile,
  onBack,
}) => {
  const s = strings();
  const [activeTab, setActiveTab] = useState<SettingsTabId>('audio');
  const [nameInput, setNameInput] = useState(save.playerName);
  const [savedNotice, setSavedNotice] = useState(false);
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

  const tabs: { id: SettingsTabId; label: string; icon: React.ReactNode }[] = [
    { id: 'audio', label: isEnglish ? 'Sound & Look' : 'Zvuk a vzhled', icon: <Volume2 className="h-5 w-5 shrink-0" /> },
    { id: 'game', label: isEnglish ? 'Text & Play' : 'Jazyk a texty', icon: <SlidersHorizontal className="h-5 w-5 shrink-0" /> },
    { id: 'profile', label: isEnglish ? 'Profile' : 'Profil', icon: <User className="h-5 w-5 shrink-0" /> },
  ];

  return (
    <RetroArcadeBackdrop>
      <div className="safe-area-shell mx-auto flex max-w-4xl flex-col justify-center overflow-hidden">
        <div className="my-auto flex w-full flex-col gap-1.5 overflow-hidden sm:gap-2.5">
          {/* Top bar — clear Back button (>=56px) + title */}
          <div className="ui-header !p-1.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <button
                type="button"
                onClick={onBack}
                className="flex min-h-[56px] shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border-2 border-[#35547A] bg-[#16263A] px-3.5 font-body text-[16px] font-extrabold text-[#D8ECFF] hover:border-[#00E5FF]"
              >
                <ArrowLeft className="h-5 w-5" />
                <span>{s.navBack}</span>
              </button>
              <h1 className="truncate font-arcade text-[#5CEEFF]" style={{ fontSize: 'clamp(1rem, 2.3vw, 1.35rem)' }}>
                {s.settingsTitle}
              </h1>
            </div>
            <span className="hide-mobile-port shrink-0 pr-2 font-body text-[15px] font-bold text-[#FFE875]">
              {save.profileAvatar ? `${save.profileAvatar} ` : ''}{save.playerName}
            </span>
          </div>

          {/* 3 crisp tabs (>=56px tap target, icon + text) */}
          <div className="grid shrink-0 grid-cols-3 gap-1.5">
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`btn-press flex min-h-[56px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 px-2 font-body text-[15px] font-extrabold sm:text-[16px] ${
                    active
                      ? 'border-[#00E5FF] bg-[#00E5FF]/22 text-[#5CEEFF]'
                      : 'border-[#35547A] bg-[#0D1B2A]/90 text-[#D8ECFF] hover:border-[#00E5FF]'
                  }`}
                >
                  {tab.icon}
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Active single-screen tab panel (no scrolling on portrait or 360px landscape) */}
          <div className="ui-panel flex flex-col justify-center overflow-hidden p-2.5 sm:p-4">
            {activeTab === 'audio' && (
              <SettingsAudioTab
                save={save}
                isEnglish={isEnglish}
                onUpdateAudio={onUpdateAudio}
                onUpdateVolumes={onUpdateVolumes}
                onPreviewSfx={onPreviewSfx}
                onUpdateUiTheme={onUpdateUiTheme}
              />
            )}
            {activeTab === 'game' && (
              <SettingsGameTab
                save={save}
                isEnglish={isEnglish}
                onUpdateLanguage={onUpdateLanguage}
                onUpdateHaptics={onUpdateHaptics}
                onUpdateReadingSpeed={onUpdateReadingSpeed}
                onUpdateGameplayMessagesMode={onUpdateGameplayMessagesMode}
              />
            )}
            {activeTab === 'profile' && (
              <SettingsProfileTab
                nameInput={nameInput}
                savedNotice={savedNotice}
                isEnglish={isEnglish}
                onNameChange={setNameInput}
                onSaveName={handleSaveName}
                onShowPrivacy={() => setShowPrivacy(true)}
                onSwitchProfile={onSwitchProfile}
                onRequestReset={() => setShowResetConfirm(true)}
              />
            )}
          </div>

          {/* Prominent gently animated PIPAP DEV Facebook link always visible */}
          <PipapDevFacebookCard isEnglish={isEnglish} />
        </div>
      </div>

      {showPrivacy && <PrivacyPolicyDialog onClose={() => setShowPrivacy(false)} />}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm">
          <div className="ui-modal-card rounded-2xl border-2 border-[#FF3D57] bg-[#0D1B2A] p-4 text-center">
            <h3 className="font-arcade text-lg text-[#FF5C75]">{s.settingsResetConfirmTitle}</h3>
            <p className="mt-2 font-body text-[17px] text-[#E6F2FF]">{s.settingsResetConfirmBody}</p>
            <div className="mt-4 flex gap-2.5">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="min-h-[56px] flex-1 cursor-pointer rounded-xl border-2 border-[#35547A] bg-[#16263A] font-body text-[16px] font-bold text-[#D8ECFF]"
              >
                {s.settingsResetCancel}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowResetConfirm(false);
                  onResetProgress();
                }}
                className="min-h-[56px] flex-1 cursor-pointer rounded-xl border-2 border-[#FF3D57] bg-[#FF3D57]/25 font-body text-[16px] font-extrabold text-[#FF8A9B]"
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
