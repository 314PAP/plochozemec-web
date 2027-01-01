export type UiThemeId = 'classic' | 'discord-dark' | 'midnight' | 'blurple' | 'light';

export interface UiThemeOption {
  id: UiThemeId;
  labelCs: string;
  labelEn: string;
  swatchBg: string;
  swatchPanel: string;
  swatchAccent: string;
  swatchText: string;
}

export const DEFAULT_UI_THEME: UiThemeId = 'classic';

export const UI_THEME_OPTIONS: readonly UiThemeOption[] = [
  {
    id: 'discord-dark',
    labelCs: 'Discord Dark',
    labelEn: 'Discord Dark',
    swatchBg: '#1E1F22',
    swatchPanel: '#2B2D31',
    swatchAccent: '#5865F2',
    swatchText: '#F2F3F5',
  },
  {
    id: 'midnight',
    labelCs: 'Midnight',
    labelEn: 'Midnight',
    swatchBg: '#0A0B0E',
    swatchPanel: '#14151A',
    swatchAccent: '#5865F2',
    swatchText: '#F2F3F5',
  },
  {
    id: 'blurple',
    labelCs: 'Blurple',
    labelEn: 'Blurple',
    swatchBg: '#1C1E42',
    swatchPanel: '#2B2F6C',
    swatchAccent: '#7B85FF',
    swatchText: '#F5F6FF',
  },
  {
    id: 'light',
    labelCs: 'Light',
    labelEn: 'Light',
    swatchBg: '#E3E5E8',
    swatchPanel: '#FFFFFF',
    swatchAccent: '#5865F2',
    swatchText: '#1E1F22',
  },
  {
    id: 'classic',
    labelCs: 'Klasické',
    labelEn: 'Classic',
    swatchBg: '#080E17',
    swatchPanel: '#0D1B2A',
    swatchAccent: '#00E5FF',
    swatchText: '#F4F8FF',
  },
] as const;

const VALID_THEME_IDS = new Set<UiThemeId>(UI_THEME_OPTIONS.map((t) => t.id));

export function sanitizeUiTheme(value: unknown): UiThemeId {
  return typeof value === 'string' && VALID_THEME_IDS.has(value as UiThemeId)
    ? (value as UiThemeId)
    : DEFAULT_UI_THEME;
}

export function getUiThemeLabel(id: UiThemeId, isEnglish: boolean): string {
  const opt = UI_THEME_OPTIONS.find((t) => t.id === id);
  if (!opt) return isEnglish ? 'Classic' : 'Klasické';
  return isEnglish ? opt.labelEn : opt.labelCs;
}

export function applyUiThemeToDocument(theme: UiThemeId): void {
  if (typeof document === 'undefined') return;
  const safe = sanitizeUiTheme(theme);
  document.documentElement.setAttribute('data-ui-theme', safe);
  document.documentElement.style.colorScheme = safe === 'light' ? 'light' : 'dark';
}
