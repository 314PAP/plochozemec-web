import React from 'react';
import { Palette } from 'lucide-react';
import { UI_THEME_OPTIONS, UiThemeId } from '../game/engine/uiThemes';

export interface UiThemeSelectorProps {
  value: UiThemeId;
  isEnglish: boolean;
  onChange: (theme: UiThemeId) => void;
}

export const UiThemeSelector: React.FC<UiThemeSelectorProps> = ({ value, isEnglish, onChange }) => (
  <div className="rounded-2xl border-2 border-[#35547A] bg-[#0D1B2A]/92 p-4 md:col-span-2">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2
        className="flex items-center gap-2 font-body font-extrabold text-[#5CEEFF]"
        style={{ fontSize: 'clamp(1rem, 1.7vw, 1.2rem)' }}
      >
        <Palette className="h-5 w-5" />
        {isEnglish ? 'UI Theme' : 'Téma rozhraní'}
      </h2>
      <span
        className="font-body text-[#CBE8FF]"
        style={{ fontSize: 'clamp(0.82rem, 1.3vw, 0.96rem)' }}
      >
        {isEnglish
          ? 'Applies instantly to menus, modals, and HUD'
          : 'Projeví se okamžitě v menu, modálech a HUD'}
      </span>
    </div>

    <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5">
      {UI_THEME_OPTIONS.map((opt) => {
        const active = value === opt.id;
        const label = isEnglish ? opt.labelEn : opt.labelCs;
        return (
          <button
            key={opt.id}
            type="button"
            aria-pressed={active}
            data-theme-option={opt.id}
            onClick={() => onChange(opt.id)}
            className={`btn-press flex cursor-pointer items-center gap-2.5 rounded-xl border-2 px-3 py-2 text-left font-body font-bold ${
              active
                ? 'border-[#00E5FF] bg-[#00E5FF]/22 text-[#5CEEFF]'
                : 'border-[#35547A] bg-[#16263A] text-[#D8ECFF] hover:border-[#00E5FF]'
            }`}
            style={{ fontSize: 'clamp(0.82rem, 1.3vw, 0.95rem)' }}
          >
            <span
              aria-hidden="true"
              className="flex h-6 w-8 shrink-0 overflow-hidden rounded-md border border-black/25 shadow-inner"
              style={{ backgroundColor: opt.swatchBg }}
            >
              <span className="h-full w-1/3" style={{ backgroundColor: opt.swatchPanel }} />
              <span className="h-full w-1/3" style={{ backgroundColor: opt.swatchAccent }} />
              <span className="h-full w-1/3" style={{ backgroundColor: opt.swatchText }} />
            </span>
            <span className="truncate">{label}</span>
          </button>
        );
      })}
    </div>
  </div>
);
