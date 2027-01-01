import { KOTEL_CARDS_BIBLICAL_METHOD } from './kotelCardsBiblicalMethod';
import { KOTEL_CARDS_CORE } from './kotelCardsCore';
import { KotelCard, KotelCategory, KotelKindBadge } from './kotelStoryTypes';

export type { KotelCard, KotelCardText, KotelCategory, KotelKindBadge } from './kotelStoryTypes';

export const KOTEL_CARDS: KotelCard[] = [
  ...KOTEL_CARDS_CORE,
  ...KOTEL_CARDS_BIBLICAL_METHOD,
];

export const TOTAL_KOTEL_CARDS = KOTEL_CARDS.length;

export function getKotelKindLabel(kind: KotelKindBadge, isEnglish: boolean): string {
  switch (kind) {
    case 'story':
      return isEnglish ? 'Story' : 'Příběh';
    case 'observation':
      return isEnglish ? 'Observation' : 'Pozorování';
    case 'model':
      return isEnglish ? 'Model' : 'Model';
    case 'text':
      return isEnglish ? 'Text reading' : 'Výklad textu';
    case 'belief':
      return isEnglish ? 'Belief' : 'Víra';
    case 'method':
      return isEnglish ? 'Method' : 'Metoda';
  }
}

export function getKotelCategoryLabel(category: KotelCategory, isEnglish: boolean): string {
  switch (category) {
    case 'intro':
      return isEnglish ? 'Intro' : 'Úvod';
    case 'globe':
      return isEnglish ? 'Sloj globers' : 'Sloj globerů';
    case 'flat':
      return isEnglish ? 'Flat views' : 'Ploché modely';
    case 'biblical':
      return isEnglish ? 'Biblical texts' : 'Biblické texty';
    case 'method':
      return isEnglish ? 'Method' : 'Metoda';
    case 'ending':
      return isEnglish ? 'Takeaway' : 'Závěr';
  }
}
