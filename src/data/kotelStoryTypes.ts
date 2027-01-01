export type KotelCategory = 'intro' | 'globe' | 'flat' | 'biblical' | 'method' | 'ending';

export type KotelKindBadge =
  | 'story'
  | 'observation'
  | 'model'
  | 'text'
  | 'belief'
  | 'method';

export interface KotelCardText {
  title: string;
  who: string;
  claim: string;
  why: string;
  check: string;
  takeaway: string;
}

export interface KotelCard {
  id: string;
  order: number;
  category: KotelCategory;
  kind: KotelKindBadge;
  accent: string;
  cs: KotelCardText;
  en: KotelCardText;
}
