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
import { getReadingSpeedLabel, READING_SPEED_OPTIONS } from '../game/engine/subtitleTiming';
import { UI_THEME_OPTIONS, UiThemeId } from '../game/engine/uiThemes';
import { strings } from '../i18n/locale';
import { GameplayMessagesMode, GameProgressSave, ReadingSpeed } from '../types/game';

export type SettingsTabId = 'audio' | 'game' | 'profile';

export interface SettingsAudioTabProps {
  save: GameProgressSave;
  isEnglish: boolean;
  onUpdateAudio: (musicEnabled: boolean, sfxEnabled: boolean) => void;
  onUpdateVolumes: (musicVol: number, sfxVol: number) => void;
  onPreviewSfx: () => void;
  onUpdateUiTheme: (theme: UiThemeId) => void;
}

export const SettingsAudioTab: React.FC<SettingsAudioTabProps> = ({
  save,
  isEnglish,
  onUpdateAudio,
  onUpdateVolumes,
  onPreviewSfx,
  onUpdateUiTheme,
}) => (
  <div className="flex flex-col gap-2.5">
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      <div className="rounded-xl border border-[#35547A] bg-[#122235]/90 px-3 py-2">
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 font-body text-[16px] font-extrabold text-[#E6F2FF]">
            <Music className="h-4 w-4 text-[#00E5FF]" />
            {isEnglish ? 'Music' : 'Hudba'} · {Math.round(save.musicVolume * 100)}%
          </span>
          <button
            type="button"
            onClick={() => onUpdateAudio(!save.musicEnabled, save.sfxEnabled)}
            className={`min-h-[44px] min-w-[72px] cursor-pointer rounded-xl border-2 px-2.5 font-body text-[15px] font-extrabold ${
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
          className="mt-2 w-full accent-[#00E5FF]"
        />
      </div>

      <div className="rounded-xl border border-[#35547A] bg-[#122235]/90 px-3 py-2">
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 font-body text-[16px] font-extrabold text-[#E6F2FF]">
            {save.sfxEnabled ? <Volume2 className="h-4 w-4 text-[#FFD600]" /> : <VolumeX className="h-4 w-4 text-[#FF5C75]" />}
            {isEnglish ? 'Effects' : 'Efekty'} · {Math.round(save.sfxVolume * 100)}%
          </span>
          <button
            type="button"
            onClick={() => onUpdateAudio(save.musicEnabled, !save.sfxEnabled)}
            className={`min-h-[44px] min-w-[72px] cursor-pointer rounded-xl border-2 px-2.5 font-body text-[15px] font-extrabold ${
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
          className="mt-2 w-full accent-[#FFD600]"
        />
      </div>
    </div>

    <div>
      <div className="mb-1.5 flex items-center gap-1.5 font-body text-[16px] font-extrabold text-[#5CEEFF]">
        <Palette className="h-4 w-4" />
        {isEnglish ? 'Theme' : 'Téma vzhledu'}
      </div>
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-5">
        {UI_THEME_OPTIONS.map((opt) => {
          const active = (save.uiTheme ?? 'classic') === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              aria-pressed={active}
              onClick={() => onUpdateUiTheme(opt.id)}
              className={`btn-press flex min-h-[56px] cursor-pointer items-center justify-center gap-2 rounded-xl border-2 px-2.5 font-body text-[15px] font-bold ${
                active
                  ? 'border-[#00E5FF] bg-[#00E5FF]/22 text-[#5CEEFF]'
                  : 'border-[#35547A] bg-[#16263A] text-[#D8ECFF] hover:border-[#00E5FF]'
              }`}
            >
              <span
                aria-hidden="true"
                className="flex h-5 w-7 shrink-0 overflow-hidden rounded border border-black/30"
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
}

export const SettingsGameTab: React.FC<SettingsGameTabProps> = ({
  save,
  isEnglish,
  onUpdateLanguage,
  onUpdateHaptics,
  onUpdateReadingSpeed,
  onUpdateGameplayMessagesMode,
}) => (
  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
    <div>
      <div className="mb-1 flex items-center gap-1.5 font-body text-[16px] font-extrabold text-[#5CEEFF]">
        <Globe className="h-4 w-4" />
        {isEnglish ? 'Language' : 'Jazyk'}
      </div>
      <div className="grid grid-cols-2 gap-1.5">
        <button
          type="button"
          onClick={() => onUpdateLanguage('cs')}
          className={`min-h-[56px] cursor-pointer rounded-xl border-2 font-body text-[16px] font-extrabold ${
            !isEnglish
              ? 'border-[#00E5FF] bg-[#00E5FF]/22 text-[#5CEEFF]'
              : 'border-[#35547A] bg-[#16263A] text-[#D8ECFF]'
          }`}
        >
          Čeština
        </button>
        <button
          type="button"
          onClick={() => onUpdateLanguage('en')}
          className={`min-h-[56px] cursor-pointer rounded-xl border-2 font-body text-[16px] font-extrabold ${
            isEnglish
              ? 'border-[#00E5FF] bg-[#00E5FF]/22 text-[#5CEEFF]'
              : 'border-[#35547A] bg-[#16263A] text-[#D8ECFF]'
          }`}
        >
          English
        </button>
      </div>
    </div>

    <div>
      <div className="mb-1 flex items-center gap-1.5 font-body text-[16px] font-extrabold text-[#E0BDFF]">
        <Vibrate className="h-4 w-4" />
        {isEnglish ? 'Vibration' : 'Vibrace'}
      </div>
      <button
        type="button"
        onClick={() => onUpdateHaptics(!save.hapticsEnabled)}
        className={`flex min-h-[56px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-2 font-body text-[16px] font-extrabold ${
          save.hapticsEnabled
            ? 'border-[#39E75F] bg-[#39E75F]/20 text-[#7DFF9C]'
            : 'border-[#35547A] bg-[#16263A] text-[#9BB2CE]'
        }`}
      >
        <Vibrate className="h-5 w-5" />
        {save.hapticsEnabled
          ? isEnglish ? 'Vibration ON' : 'Vibrace ZAPNUTÉ'
          : isEnglish ? 'Vibration OFF' : 'Vibrace VYPNUTÉ'}
      </button>
    </div>

    <div>
      <div className="mb-1 font-body text-[16px] font-extrabold text-[#FFE875]">
        {isEnglish ? 'Reading speed' : 'Rychlost titulků'}
      </div>
      <div className="grid grid-cols-3 gap-1.5">
        {READING_SPEED_OPTIONS.map((opt) => {
          const active = (save.readingSpeed ?? 'normal') === opt;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => onUpdateReadingSpeed(opt)}
              className={`min-h-[56px] cursor-pointer rounded-xl border-2 px-1 font-body text-[15px] font-bold ${
                active
                  ? 'border-[#FFD600] bg-[#FFD600]/22 text-[#FFE875]'
                  : 'border-[#35547A] bg-[#16263A] text-[#D8ECFF]'
              }`}
            >
              {getReadingSpeedLabel(opt, isEnglish)}
            </button>
          );
        })}
      </div>
    </div>

    <div>
      <div className="mb-1 flex items-center gap-1.5 font-body text-[16px] font-extrabold text-[#5CEEFF]">
        <MessageSquare className="h-4 w-4" />
        {isEnglish ? 'Messages in play' : 'Hlášky ve hře'}
      </div>
      <div className="grid grid-cols-3 gap-1.5">
        {(
          [
            { id: 'off', cz: 'Vyp.', en: 'Off' },
            { id: 'minimal', cz: 'Malé', en: 'Small' },
            { id: 'menu', cz: 'V menu', en: 'Menu' },
          ] as const
        ).map((opt) => {
          const active = (save.gameplayMessagesMode ?? 'menu') === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onUpdateGameplayMessagesMode(opt.id)}
              className={`min-h-[56px] cursor-pointer rounded-xl border-2 px-1 font-body text-[15px] font-bold ${
                active
                  ? 'border-[#00E5FF] bg-[#00E5FF]/22 text-[#7CEEFF]'
                  : 'border-[#35547A] bg-[#16263A] text-[#D8ECFF]'
              }`}
            >
              {isEnglish ? opt.en : opt.cz}
            </button>
          );
        })}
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
    <div className="flex flex-col gap-2.5">
      <form onSubmit={onSaveName} className="flex gap-2">
        <input
          type="text"
          maxLength={24}
          value={nameInput}
          placeholder={isEnglish ? 'Your name' : 'Tvoje jméno'}
          onChange={(e) => onNameChange(e.target.value)}
          className="min-h-[56px] flex-1 rounded-xl border-2 border-[#35547A] bg-[#080E17] px-3.5 font-body text-[17px] font-bold text-[#F4F8FF] outline-none focus:border-[#00E5FF]"
        />
        <button
          type="submit"
          disabled={!nameInput.trim()}
          className="flex min-h-[56px] shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border-2 border-[#39E75F] bg-[#39E75F]/20 px-4 font-body text-[16px] font-extrabold text-[#7DFF9C] disabled:opacity-45"
        >
          <UserCheck className="h-5 w-5" />
          <span>{savedNotice ? 'OK!' : isEnglish ? 'Save' : 'Uložit'}</span>
        </button>
      </form>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <button
          type="button"
          onClick={onSwitchProfile}
          className="flex min-h-[56px] cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-[#FFD600]/70 bg-[#FFD600]/16 px-3 font-body text-[16px] font-bold text-[#FFE875]"
        >
          <LogOut className="h-5 w-5 shrink-0" />
          <span className="truncate">{s.settingsSignOut}</span>
        </button>
        <button
          type="button"
          onClick={onShowPrivacy}
          className="flex min-h-[56px] cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-[#35547A] bg-[#16263A] px-3 font-body text-[16px] font-bold text-[#D8ECFF]"
        >
          <Shield className="h-5 w-5 shrink-0" />
          <span className="truncate">{isEnglish ? 'Privacy' : 'Soukromí'}</span>
        </button>
        <button
          type="button"
          onClick={onRequestReset}
          className="flex min-h-[56px] cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-[#FF3D57]/75 bg-[#FF3D57]/16 px-3 font-body text-[16px] font-bold text-[#FF8A9B]"
        >
          <Trash2 className="h-5 w-5 shrink-0" />
          <span className="truncate">{isEnglish ? 'Reset data' : 'Smazat postup'}</span>
        </button>
      </div>
    </div>
  );
};
