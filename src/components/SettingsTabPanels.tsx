import React from 'react';
import {
  Globe,
  LogOut,
  MessageSquare,
  Music,
  Palette,
  Shield,
  Trash2,
  UserCheck,
  Vibrate,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AudioDiagnosticSnapshot, TestSoundResult } from '../game/audio/audioUnlockHelpers';
import { getReadingSpeedLabel, READING_SPEED_OPTIONS } from '../game/engine/subtitleTiming';
import { UI_THEME_OPTIONS, UiThemeId } from '../game/engine/uiThemes';
import { TOUCH_CONTROLS_DEFAULT_MODE, TOUCH_CONTROLS_DEFAULT_OPACITY, TOUCH_CONTROLS_DEFAULT_SCALE } from '../data/touchControlsHelpers';
import { strings } from '../i18n/locale';
import { GameplayMessagesMode, GameProgressSave, ReadingSpeed, TouchControlsMode } from '../types/game';
import { AudioDiagnosticStrip } from './AudioDiagnosticStrip';

export type SettingsTabId = 'audio' | 'game' | 'profile';

export interface SettingsAudioTabProps {
  save: GameProgressSave;
  isEnglish: boolean;
  onUpdateAudio: (musicEnabled: boolean, sfxEnabled: boolean) => void;
  onUpdateVolumes: (musicVol: number, sfxVol: number) => void;
  onPreviewSfx: () => void;
  getAudioDiagnostic: () => AudioDiagnosticSnapshot;
  subscribeAudioState: (listener: () => void) => () => void;
  onTestSound: () => TestSoundResult;
  onUpdateUiTheme: (theme: UiThemeId) => void;
}

export const SettingsAudioTab: React.FC<SettingsAudioTabProps> = ({
  save,
  isEnglish,
  onUpdateAudio,
  onUpdateVolumes,
  onPreviewSfx,
  getAudioDiagnostic,
  subscribeAudioState,
  onTestSound,
  onUpdateUiTheme,
}) => (
  <div className="flex flex-col" style={{ gap: 'var(--ui-gap-sm)' }}>
    <div className="settings-two-col grid grid-cols-1 sm:grid-cols-2" style={{ gap: 'var(--ui-gap-sm)' }}>
      <div
        className="rounded-xl border border-[#35547A] bg-[#122235]/90"
        style={{ padding: 'var(--ui-pad-sm) var(--ui-pad)' }}
      >
        <div className="flex items-center justify-between gap-2">
          <span
            className="flex items-center gap-1.5 truncate font-body font-extrabold text-[#E6F2FF]"
            style={{ fontSize: 'var(--ui-text-base)' }}
          >
            <Music className="fluid-icon-sm text-[#00E5FF]" />
            {isEnglish ? 'Music' : 'Hudba'} · {Math.round(save.musicVolume * 100)}%
          </span>
          <button
            type="button"
            onClick={() => onUpdateAudio(!save.musicEnabled, save.sfxEnabled)}
            className={`fluid-btn-sm shrink-0 cursor-pointer border-2 font-body font-extrabold ${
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
          aria-label={isEnglish ? 'Music volume' : 'Hlasitost hudby'}
          value={save.musicVolume}
          onChange={(e) => onUpdateVolumes(Number(e.target.value), save.sfxVolume)}
          className="settings-slider-input mt-1 w-full accent-[#00E5FF]"
        />
      </div>

      <div
        className="rounded-xl border border-[#35547A] bg-[#122235]/90"
        style={{ padding: 'var(--ui-pad-sm) var(--ui-pad)' }}
      >
        <div className="flex items-center justify-between gap-2">
          <span
            className="flex items-center gap-1.5 truncate font-body font-extrabold text-[#E6F2FF]"
            style={{ fontSize: 'var(--ui-text-base)' }}
          >
            {save.sfxEnabled ? <Volume2 className="fluid-icon-sm text-[#FFD600]" /> : <VolumeX className="fluid-icon-sm text-[#FF5C75]" />}
            {isEnglish ? 'Effects' : 'Efekty'} · {Math.round(save.sfxVolume * 100)}%
          </span>
          <button
            type="button"
            onClick={() => onUpdateAudio(save.musicEnabled, !save.sfxEnabled)}
            className={`fluid-btn-sm shrink-0 cursor-pointer border-2 font-body font-extrabold ${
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
          aria-label={isEnglish ? 'Sound effects volume' : 'Hlasitost efektů'}
          value={save.sfxVolume}
          onChange={(e) => onUpdateVolumes(save.musicVolume, Number(e.target.value))}
          onMouseUp={onPreviewSfx}
          onTouchEnd={onPreviewSfx}
          className="settings-slider-input mt-1 w-full accent-[#FFD600]"
        />
      </div>
    </div>

    <AudioDiagnosticStrip
      isEnglish={isEnglish}
      getDiagnostic={getAudioDiagnostic}
      subscribeAudioState={subscribeAudioState}
      onTestSound={onTestSound}
    />

    <div className="settings-theme-wrap">
      <div
        className="settings-theme-label mb-1 flex items-center gap-1.5 font-body font-extrabold text-[#5CEEFF]"
        style={{ fontSize: 'var(--ui-text-sm)' }}
      >
        <Palette className="fluid-icon-sm" />
        <span className="settings-theme-label-text">{isEnglish ? 'Theme' : 'Téma vzhledu'}</span>
      </div>
      <div className="settings-theme-grid grid grid-cols-2 sm:grid-cols-5" style={{ gap: 'var(--ui-gap-sm)' }}>
        {UI_THEME_OPTIONS.map((opt) => {
          const active = (save.uiTheme ?? 'classic') === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              aria-pressed={active}
              onClick={() => onUpdateUiTheme(opt.id)}
              className={`fluid-btn-sm btn-press flex cursor-pointer items-center justify-center border-2 font-body font-bold ${
                active
                  ? 'border-[#00E5FF] bg-[#00E5FF]/22 text-[#5CEEFF]'
                  : 'border-[#35547A] bg-[#16263A] text-[#D8ECFF] hover:border-[#00E5FF]'
              }`}
              style={{ padding: '0 clamp(4px, 0.9dvw, 10px)' }}
            >
              <span
                aria-hidden="true"
                className="flex h-4 w-5 shrink-0 overflow-hidden rounded border border-black/30"
                style={{ backgroundColor: opt.swatchBg }}
              >
                <span className="h-full w-1/3" style={{ backgroundColor: opt.swatchPanel }} />
                <span className="h-full w-1/3" style={{ backgroundColor: opt.swatchAccent }} />
                <span className="h-full w-1/3" style={{ backgroundColor: opt.swatchText }} />
              </span>
              <span className="truncate">{isEnglish ? opt.labelEn : opt.labelCs}</span>
            </button>
          );
        })}
      </div>
    </div>
  </div>
);

export interface SettingsGameTabProps {
  save: GameProgressSave;
  isEnglish: boolean;
  onUpdateLanguage: (code: 'cs' | 'en') => void;
  onUpdateHaptics: (enabled: boolean) => void;
  onUpdateReadingSpeed: (speed: ReadingSpeed) => void;
  onUpdateGameplayMessagesMode: (mode: GameplayMessagesMode) => void;
  onUpdateTouchControls: (patch: { mode?: TouchControlsMode; scale?: number; opacity?: number }) => void;
}

export const SettingsGameTab: React.FC<SettingsGameTabProps> = ({
  save,
  isEnglish,
  onUpdateLanguage,
  onUpdateHaptics,
  onUpdateReadingSpeed,
  onUpdateGameplayMessagesMode,
  onUpdateTouchControls,
}) => (
  <div className="settings-two-col grid grid-cols-1 sm:grid-cols-2" style={{ gap: 'var(--ui-gap-sm)' }}>
    <div>
      <div className="settings-tab-label mb-1 flex items-center gap-1.5 font-body font-extrabold text-[#5CEEFF]" style={{ fontSize: 'var(--ui-text-sm)' }}>
        <Globe className="fluid-icon-sm" />
        {isEnglish ? 'Language' : 'Jazyk'}
      </div>
      <div className="grid grid-cols-2" style={{ gap: 'var(--ui-gap-sm)' }}>
        <button
          type="button"
          onClick={() => onUpdateLanguage('cs')}
          className={`fluid-btn cursor-pointer border-2 font-body font-extrabold ${
            !isEnglish ? 'border-[#00E5FF] bg-[#00E5FF]/22 text-[#5CEEFF]' : 'border-[#35547A] bg-[#16263A] text-[#D8ECFF]'
          }`}
        >
          Čeština
        </button>
        <button
          type="button"
          onClick={() => onUpdateLanguage('en')}
          className={`fluid-btn cursor-pointer border-2 font-body font-extrabold ${
            isEnglish ? 'border-[#00E5FF] bg-[#00E5FF]/22 text-[#5CEEFF]' : 'border-[#35547A] bg-[#16263A] text-[#D8ECFF]'
          }`}
        >
          English
        </button>
      </div>
    </div>

    <div>
      <div className="settings-tab-label mb-1 flex items-center gap-1.5 font-body font-extrabold text-[#E0BDFF]" style={{ fontSize: 'var(--ui-text-sm)' }}>
        <Vibrate className="fluid-icon-sm" />
        {isEnglish ? 'Vibration' : 'Vibrace'}
      </div>
      <button
        type="button"
        onClick={() => onUpdateHaptics(!save.hapticsEnabled)}
        className={`fluid-btn flex w-full cursor-pointer items-center justify-center border-2 font-body font-extrabold ${
          save.hapticsEnabled ? 'border-[#39E75F] bg-[#39E75F]/20 text-[#7DFF9C]' : 'border-[#35547A] bg-[#16263A] text-[#9BB2CE]'
        }`}
      >
        <Vibrate className="fluid-icon-sm" />
        <span className="truncate">
          {save.hapticsEnabled ? (isEnglish ? 'ON' : 'ZAPNUTÉ') : (isEnglish ? 'OFF' : 'VYPNUTÉ')}
        </span>
      </button>
    </div>

    <div>
      <div className="settings-tab-label mb-1 font-body font-extrabold text-[#FFE875]" style={{ fontSize: 'var(--ui-text-sm)' }}>
        {isEnglish ? 'Reading speed' : 'Rychlost titulků'}
      </div>
      <div className="grid grid-cols-3" style={{ gap: 'var(--ui-gap-sm)' }}>
        {READING_SPEED_OPTIONS.map((opt) => {
          const active = (save.readingSpeed ?? 'normal') === opt;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => onUpdateReadingSpeed(opt)}
              className={`fluid-btn cursor-pointer border-2 font-body font-bold ${
                active ? 'border-[#FFD600] bg-[#FFD600]/22 text-[#FFE875]' : 'border-[#35547A] bg-[#16263A] text-[#D8ECFF]'
              }`}
              style={{ padding: '0 clamp(2px, 0.7dvw, 8px)', fontSize: 'var(--ui-text-sm)' }}
            >
              <span className="truncate">{getReadingSpeedLabel(opt, isEnglish)}</span>
            </button>
          );
        })}
      </div>
    </div>

    <div>
      <div className="settings-tab-label mb-1 flex items-center gap-1.5 font-body font-extrabold text-[#5CEEFF]" style={{ fontSize: 'var(--ui-text-sm)' }}>
        <MessageSquare className="fluid-icon-sm" />
        {isEnglish ? 'Messages in play' : 'Hlášky ve hře'}
      </div>
      <div className="grid grid-cols-3" style={{ gap: 'var(--ui-gap-sm)' }}>
        {([{ id: 'off', cz: 'Vyp.', en: 'Off' }, { id: 'minimal', cz: 'Malé', en: 'Small' }, { id: 'menu', cz: 'V menu', en: 'Menu' }] as const).map((opt) => {
          const active = (save.gameplayMessagesMode ?? 'menu') === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onUpdateGameplayMessagesMode(opt.id)}
              className={`fluid-btn cursor-pointer border-2 font-body font-bold ${
                active ? 'border-[#00E5FF] bg-[#00E5FF]/22 text-[#7CEEFF]' : 'border-[#35547A] bg-[#16263A] text-[#D8ECFF]'
              }`}
              style={{ padding: '0 clamp(2px, 0.7dvw, 8px)', fontSize: 'var(--ui-text-sm)' }}
            >
              <span className="truncate">{isEnglish ? opt.en : opt.cz}</span>
            </button>
          );
        })}
      </div>
    </div>

    <div className="settings-span-two sm:col-span-2 rounded-xl border border-[#35547A] bg-[#122235]/90" style={{ padding: 'var(--ui-pad-sm) var(--ui-pad)' }}>
      <div className="settings-touch-grid grid grid-cols-1 sm:grid-cols-[1fr_1fr_1fr] items-center" style={{ gap: 'var(--ui-gap-sm)' }}>
        <div className="grid grid-cols-3" style={{ gap: 'var(--ui-gap-sm)' }}>
          {([{ id: 'auto', cz: 'Auto', en: 'Auto' }, { id: 'always', cz: 'Vždy', en: 'On' }, { id: 'off', cz: 'Vyp.', en: 'Off' }] as const).map((opt) => {
            const active = (save.touchControlsMode ?? TOUCH_CONTROLS_DEFAULT_MODE) === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => onUpdateTouchControls({ mode: opt.id })}
                className={`fluid-btn-sm cursor-pointer border-2 font-body font-bold ${
                  active ? 'border-[#00E5FF] bg-[#00E5FF]/22 text-[#7CEEFF]' : 'border-[#35547A] bg-[#16263A] text-[#D8ECFF]'
                }`}
                style={{ padding: '0 4px', fontSize: 'var(--ui-text-xs)' }}
              >
                <span className="truncate">{isEnglish ? opt.en : opt.cz}</span>
              </button>
            );
          })}
        </div>
        <label className="flex flex-col font-body font-bold text-[#CBE8FF]" style={{ fontSize: 'var(--ui-text-xs)', lineHeight: 1.05 }}>
          <span className="truncate">{isEnglish ? 'Touch size' : 'Velikost'} · {Math.round((save.touchControlsScale ?? TOUCH_CONTROLS_DEFAULT_SCALE) * 100)}%</span>
          <input type="range" min={0.7} max={1.35} step={0.05} value={save.touchControlsScale ?? TOUCH_CONTROLS_DEFAULT_SCALE} onChange={(e) => onUpdateTouchControls({ scale: Number(e.target.value) })} className="settings-slider-input mt-1 w-full accent-[#00E5FF]" />
        </label>
        <label className="flex flex-col font-body font-bold text-[#CBE8FF]" style={{ fontSize: 'var(--ui-text-xs)', lineHeight: 1.05 }}>
          <span className="truncate">{isEnglish ? 'Opacity' : 'Průsvitnost'} · {Math.round((save.touchControlsOpacity ?? TOUCH_CONTROLS_DEFAULT_OPACITY) * 100)}%</span>
          <input type="range" min={0.25} max={0.95} step={0.05} value={save.touchControlsOpacity ?? TOUCH_CONTROLS_DEFAULT_OPACITY} onChange={(e) => onUpdateTouchControls({ opacity: Number(e.target.value) })} className="settings-slider-input mt-1 w-full accent-[#FFD600]" />
        </label>
      </div>
    </div>
  </div>
);

export interface SettingsProfileTabProps {
  nameInput: string;
  savedNotice: boolean;
  isEnglish: boolean;
  onNameChange: (val: string) => void;
  onSaveName: (e: React.FormEvent) => void;
  onShowPrivacy: () => void;
  onSwitchProfile: () => void;
  onRequestReset: () => void;
}

export const SettingsProfileTab: React.FC<SettingsProfileTabProps> = ({
  nameInput,
  savedNotice,
  isEnglish,
  onNameChange,
  onSaveName,
  onShowPrivacy,
  onSwitchProfile,
  onRequestReset,
}) => {
  const s = strings();
  return (
    <div className="flex flex-col" style={{ gap: 'var(--ui-gap)' }}>
      <form onSubmit={onSaveName} className="flex" style={{ gap: 'var(--ui-gap-sm)' }}>
        <input
          type="text"
          maxLength={24}
          value={nameInput}
          placeholder={isEnglish ? 'Your name' : 'Tvoje jméno'}
          onChange={(e) => onNameChange(e.target.value)}
          className="fluid-btn flex-1 border-2 border-[#35547A] bg-[#080E17] font-body font-bold text-[#F4F8FF] outline-none focus:border-[#00E5FF]"
        />
        <button
          type="submit"
          disabled={!nameInput.trim()}
          className="fluid-btn flex shrink-0 cursor-pointer items-center border-2 border-[#39E75F] bg-[#39E75F]/20 font-body font-extrabold text-[#7DFF9C] disabled:opacity-45"
        >
          <UserCheck className="fluid-icon-sm" />
          <span>{savedNotice ? 'OK!' : isEnglish ? 'Save' : 'Uložit'}</span>
        </button>
      </form>

      <div className="settings-profile-grid grid grid-cols-1 sm:grid-cols-3" style={{ gap: 'var(--ui-gap-sm)' }}>
        <button
          type="button"
          onClick={onSwitchProfile}
          className="fluid-btn flex cursor-pointer items-center justify-center border-2 border-[#FFD600]/70 bg-[#FFD600]/16 font-body font-bold text-[#FFE875]"
        >
          <LogOut className="fluid-icon-sm" />
          <span className="truncate">{s.settingsSignOut}</span>
        </button>
        <button
          type="button"
          onClick={onShowPrivacy}
          className="fluid-btn flex cursor-pointer items-center justify-center border-2 border-[#35547A] bg-[#16263A] font-body font-bold text-[#D8ECFF]"
        >
          <Shield className="fluid-icon-sm" />
          <span className="truncate">{isEnglish ? 'Privacy' : 'Soukromí'}</span>
        </button>
        <button
          type="button"
          onClick={onRequestReset}
          className="fluid-btn flex cursor-pointer items-center justify-center border-2 border-[#FF3D57]/75 bg-[#FF3D57]/16 font-body font-bold text-[#FF8A9B]"
        >
          <Trash2 className="fluid-icon-sm" />
          <span className="truncate">{isEnglish ? 'Reset data' : 'Smazat postup'}</span>
        </button>
      </div>
    </div>
  );
};
