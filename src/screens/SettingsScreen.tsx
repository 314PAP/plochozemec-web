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
import { AudioDiagnosticSnapshot, TestSoundResult } from '../game/audio/audioUnlockHelpers';
import { strings } from '../i18n/locale';
import { GameplayMessagesMode, GameProgressSave, ReadingSpeed, TouchControlsMode, UiThemeId } from '../types/game';
import { useScreenKeyboard } from './useScreenKeyboard';

export interface SettingsScreenProps {
  save: GameProgressSave;
  isEnglish: boolean;
  onUpdateName: (name: string) => void;
  onUpdateAudio: (musicEnabled: boolean, sfxEnabled: boolean) => void;
  onUpdateVolumes: (musicVol: number, sfxVol: number) => void;
  onPreviewSfx: () => void;
  getAudioDiagnostic: () => AudioDiagnosticSnapshot;
  subscribeAudioState: (listener: () => void) => () => void;
  onTestSound: () => TestSoundResult;
  onUpdateHaptics: (enabled: boolean) => void;
  onUpdateLanguage: (code: 'cs' | 'en') => void;
  onUpdateReadingSpeed: (speed: ReadingSpeed) => void;
  onUpdateGameplayMessagesMode: (mode: GameplayMessagesMode) => void;
  onUpdateTouchControls: (patch: { mode?: TouchControlsMode; scale?: number; opacity?: number }) => void;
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
  getAudioDiagnostic,
  subscribeAudioState,
  onTestSound,
  onUpdateHaptics,
  onUpdateLanguage,
  onUpdateReadingSpeed,
  onUpdateGameplayMessagesMode,
  onUpdateTouchControls,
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
    { id: 'audio', label: isEnglish ? 'Sound & Look' : 'Zvuk a vzhled', icon: <Volume2 className="fluid-icon-sm" /> },
    { id: 'game', label: isEnglish ? 'Text & Play' : 'Jazyk a texty', icon: <SlidersHorizontal className="fluid-icon-sm" /> },
    { id: 'profile', label: isEnglish ? 'Profile' : 'Profil', icon: <User className="fluid-icon-sm" /> },
  ];

  return (
    <RetroArcadeBackdrop>
      <div className="fluid-shell mx-auto" style={{ width: 'min(54rem, 100%)' }}>
        <div className="fluid-stack my-auto">
          <div className="fluid-header">
            <div className="flex min-w-0 items-center" style={{ gap: 'var(--ui-gap-sm)' }}>
              <button
                type="button"
                onClick={onBack}
                className="fluid-btn-sm flex shrink-0 cursor-pointer items-center border-2 border-[#35547A] bg-[#16263A] font-body font-extrabold text-[#D8ECFF] hover:border-[#00E5FF]"
              >
                <ArrowLeft className="fluid-icon-sm" />
                <span>{s.navBack}</span>
              </button>
              <h1 className="truncate py-1 font-arcade leading-normal text-[#5CEEFF]" style={{ fontSize: 'var(--ui-text-lg)' }}>
                {s.settingsTitle}
              </h1>
            </div>
            <span className="hide-mobile-port shrink-0 font-body font-bold text-[#FFE875]" style={{ fontSize: 'var(--ui-text-sm)' }}>
              {save.profileAvatar ? `${save.profileAvatar} ` : ''}{save.playerName}
            </span>
          </div>

          <div className="grid shrink-0 grid-cols-3" style={{ gap: 'var(--ui-gap-sm)' }}>
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`fluid-btn btn-press flex cursor-pointer items-center justify-center border-2 font-body font-extrabold ${
                    active
                      ? 'border-[#00E5FF] bg-[#00E5FF]/22 text-[#5CEEFF]'
                      : 'border-[#35547A] bg-[#0D1B2A]/90 text-[#D8ECFF] hover:border-[#00E5FF]'
                  }`}
                  style={{ padding: '0 clamp(4px, 1dvw, 12px)' }}
                >
                  {tab.icon}
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="fluid-panel justify-start">
            {activeTab === 'audio' && (
              <SettingsAudioTab
                save={save}
                isEnglish={isEnglish}
                onUpdateAudio={onUpdateAudio}
                onUpdateVolumes={onUpdateVolumes}
                onPreviewSfx={onPreviewSfx}
                getAudioDiagnostic={getAudioDiagnostic}
                subscribeAudioState={subscribeAudioState}
                onTestSound={onTestSound}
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
                onUpdateTouchControls={onUpdateTouchControls}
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

          <PipapDevFacebookCard isEnglish={isEnglish} />
        </div>
      </div>

      {showPrivacy && <PrivacyPolicyDialog onClose={() => setShowPrivacy(false)} />}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-2 backdrop-blur-sm">
          <div className="fluid-modal-card border-2 border-[#FF3D57] bg-[#0D1B2A] text-center">
            <h3 className="font-arcade text-[#FF5C75]" style={{ fontSize: 'var(--ui-text-lg)' }}>
              {s.settingsResetConfirmTitle}
            </h3>
            <p className="font-body text-[#E6F2FF]" style={{ fontSize: 'var(--ui-text-base)' }}>
              {s.settingsResetConfirmBody}
            </p>
            <div className="grid grid-cols-2" style={{ gap: 'var(--ui-gap)' }}>
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="fluid-btn cursor-pointer border-2 border-[#35547A] bg-[#16263A] font-body font-bold text-[#D8ECFF]"
              >
                {s.settingsResetCancel}
              </button>
              <button
                type="button"
                onClick={() => { setShowResetConfirm(false); onResetProgress(); }}
                className="fluid-btn cursor-pointer border-2 border-[#FF3D57] bg-[#FF3D57]/25 font-body font-extrabold text-[#FF8A9B]"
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
