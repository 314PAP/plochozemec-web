import { GameLanguage } from "../types/game";
import { UiStrings } from "./stringsTypes";
import { CS_STRINGS } from "./stringsCs";
import { EN_STRINGS } from "./stringsEn";
export type { UiStrings } from "./stringsTypes";
export * from "./catalogs";
export * from "./localeHelpers";

class LocaleStore {
  currentLanguage: GameLanguage = GameLanguage.CZECH;

  get isEnglish(): boolean {
    return this.currentLanguage === GameLanguage.ENGLISH;
  }

  tr(cs: string, en: string): string {
    return this.isEnglish ? en : cs;
  }

  setLanguageCode(code: string): GameLanguage {
    this.currentLanguage = code === GameLanguage.ENGLISH ? GameLanguage.ENGLISH : GameLanguage.CZECH;
    return this.currentLanguage;
  }
}

export const GameLocale = new LocaleStore();


export function strings(): UiStrings {
  return GameLocale.isEnglish ? EN_STRINGS : CS_STRINGS;
}