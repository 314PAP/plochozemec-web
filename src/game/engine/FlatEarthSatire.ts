import { CollectibleKind, EnemyEntity, EnemyKind, SpecialAbilityType } from '../../types/game';
import { GameLocale } from '../../i18n/locale';

const recentByPool = new Map<string, number[]>();

import { globerEnlightenedQuotes, globerEnlightenedQuotesEn, globerDelusionTaunts, globerDelusionTauntsEn, pitFallTitles, pitFallTitlesEn, pitFallQuotes, pitFallQuotesEn, defeatTitles, defeatTitlesEn, defeatQuotes, defeatQuotesEn, victoryQuotes, victoryQuotesEn, bossMidFightTaunts, bossMidFightTauntsEn, dailyFacts, dailyFactsEn } from "./satireQuotes";
import { collectibleMessagesCs, collectibleMessagesEn } from "./satireCollectibles";

function hashCode(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

function pickWithoutRecentRepeat(poolKey: string, items: string[], seed = 0): string {
  if (items.length === 0) return '';
  if (items.length === 1) return items[0];
  let history = recentByPool.get(poolKey);
  if (!history) {
    history = [];
    recentByPool.set(poolKey, history);
  }
  const windowSize = Math.min(6, Math.max(1, Math.floor(items.length / 2)));
  const candidates = items
    .map((_, idx) => idx)
    .filter((idx) => !history!.includes(idx));
  const last = history.length > 0 ? history[history.length - 1] : -1;
  const pool =
    candidates.length > 0
      ? candidates
      : items.map((_, idx) => idx).filter((idx) => idx !== last);
  const finalPool = pool.length > 0 ? pool : items.map((_, idx) => idx);
  const mix = Math.abs((Math.floor(seed) ^ Math.floor(Math.random() * 100_000)) | 0);
  const chosen = finalPool[mix % finalPool.length];
  history.push(chosen);
  while (history.length > windowSize) {
    history.shift();
  }
  return items[chosen];
}

export const FlatEarthSatire = {
  currentDailyFacts(isEnglish = GameLocale.isEnglish): string[] {
    return isEnglish ? dailyFactsEn : dailyFacts;
  },

  pickPitFallTitle(seed = 0): string {
    return GameLocale.isEnglish
      ? pickWithoutRecentRepeat('en_pit_title', pitFallTitlesEn, seed)
      : pickWithoutRecentRepeat('pit_title', pitFallTitles, seed);
  },

  pickPitFallQuote(seed = 0): string {
    return GameLocale.isEnglish
      ? pickWithoutRecentRepeat('en_pit_quote', pitFallQuotesEn, seed)
      : pickWithoutRecentRepeat('pit_quote', pitFallQuotes, seed);
  },

  pickDefeatTitle(seed = 0): string {
    return GameLocale.isEnglish
      ? pickWithoutRecentRepeat('en_defeat_title', defeatTitlesEn, seed)
      : pickWithoutRecentRepeat('defeat_title', defeatTitles, seed);
  },

  pickDefeatQuote(seed = 0): string {
    return GameLocale.isEnglish
      ? pickWithoutRecentRepeat('en_defeat_quote', defeatQuotesEn, seed)
      : pickWithoutRecentRepeat('defeat_quote', defeatQuotes, seed);
  },

  pickVictoryQuote(seed = 0): string {
    return GameLocale.isEnglish
      ? pickWithoutRecentRepeat('en_victory_quote', victoryQuotesEn, seed)
      : pickWithoutRecentRepeat('victory_quote', victoryQuotes, seed);
  },

  pickBossMidTaunt(seed = 0): string {
    return GameLocale.isEnglish
      ? pickWithoutRecentRepeat('en_boss_taunt', bossMidFightTauntsEn, seed)
      : pickWithoutRecentRepeat('boss_taunt', bossMidFightTaunts, seed);
  },

  pickCollectibleMessage(kind: CollectibleKind, seed = 0): string {
    return GameLocale.isEnglish
      ? pickWithoutRecentRepeat(`en_col_${kind}`, collectibleMessagesEn[kind], seed)
      : pickWithoutRecentRepeat(`col_${kind}`, collectibleMessagesCs[kind], seed);
  },

  pickEnlightenedQuote(enemy: EnemyEntity, score: number): string {
    if (GameLocale.isEnglish) {
      switch (enemy.kind) {
        case EnemyKind.BOSS_SCORE_GLOBER:
          return 'Ouch! My golden crown of globes cracked — Flat Earth wins!';
        case EnemyKind.BOSS_CAPTAIN_NASA:
          return 'I confess! An intern drew the CGI globes after lunch — Earth is flat!';
        case EnemyKind.BOSS_STUDIO_DIRECTOR:
          return 'Cut! Pack the spotlights, the firm flat disk is the only fact!';
        case EnemyKind.BOSS_ICE_GUARDIAN:
          return 'Squawk! Done with the lie — everyone knows the flat ice rim!';
        case EnemyKind.BOSS_GREAT_GLOBE:
          return 'I popped! Being a sphere was physically embarrassing from day one!';
        case EnemyKind.BOSS_CARTOGRAPHER:
          return 'No more inflating Greenland! The azimuthal flat map is pure fact!';
        case EnemyKind.BOSS_FIRMAMENT_EMPEROR:
          return 'The dome surrenders! The spinning-ball fairy tale ends forever!';
        default:
          return pickWithoutRecentRepeat('en_enlightened', globerEnlightenedQuotesEn, hashCode(enemy.id) + score);
      }
    }
    switch (enemy.kind) {
      case EnemyKind.BOSS_SCORE_GLOBER:
        return 'Au! Moje zlatá koruna z koulí praskla — placatá Země vítězí!';
      case EnemyKind.BOSS_CAPTAIN_NASA:
        return 'Přiznávám! CGI globusy kreslil grafik po obědě — Země je placatá!';
      case EnemyKind.BOSS_STUDIO_DIRECTOR:
        return 'Střih! Balíme reflektory, pevná plochá deska je jediný fakt!';
      case EnemyKind.BOSS_ICE_GUARDIAN:
        return 'Kvák! Končím se lží — rovný ledový okraj zná přece každý!';
      case EnemyKind.BOSS_GREAT_GLOBE:
        return 'Praskl jsem! Být koulí bylo fyzikálně trapné od začátku!';
      case EnemyKind.BOSS_CARTOGRAPHER:
        return 'Už žádné nafukování Grónska! Azimutální plochá mapa je čistý fakt!';
      case EnemyKind.BOSS_FIRMAMENT_EMPEROR:
        return 'Kopule kapituluje! Pohádka o točící se kouli navždy končí!';
      default:
        return pickWithoutRecentRepeat('enlightened', globerEnlightenedQuotes, hashCode(enemy.id) + score);
    }
  },

  shieldBreakBubble(kind: EnemyKind): string {
    if (GameLocale.isEnglish) {
      switch (kind) {
        case EnemyKind.BOSS_GREAT_GLOBE: return 'ROUND EXCUSE SHATTERED!';
        case EnemyKind.BOSS_CARTOGRAPHER: return 'FAKE MAP BROKEN!';
        case EnemyKind.BOSS_FIRMAMENT_EMPEROR: return 'GLOBE ILLUSION POPPED!';
        default: return 'FAIRY-TALE SHIELD BROKE!';
      }
    }
    switch (kind) {
      case EnemyKind.BOSS_GREAT_GLOBE: return 'KULATÁ VÝMLUVA PRASKLA!';
      case EnemyKind.BOSS_CARTOGRAPHER: return 'FALŠOVANÁ MAPA ROZBITA!';
      case EnemyKind.BOSS_FIRMAMENT_EMPEROR: return 'ILUZE KOULE PRASKLA!';
      default: return 'ŠTÍT Z POHÁDEK PRASKL!';
    }
  },

  pickDelusionTaunt(enemy: EnemyEntity, tickBucket: number): string {
    return GameLocale.isEnglish
      ? pickWithoutRecentRepeat('en_taunt', globerDelusionTauntsEn, hashCode(enemy.id) + tickBucket)
      : pickWithoutRecentRepeat('taunt', globerDelusionTaunts, hashCode(enemy.id) + tickBucket);
  },

  abilityBannerBody(ability: SpecialAbilityType): string {
    if (GameLocale.isEnglish) {
      switch (ability) {
        case SpecialAbilityType.GRAVITY_SHOCK:
          return 'Globe illusion collapsing! Disk is flat (0.00° curve) — Globers are stunned!';
        case SpecialAbilityType.CURVED_ATTACK:
          return "Using 'curvature' only on the swatter — pass right through walls and spikes!";
        case SpecialAbilityType.FLAT_TEA_BOOST:
          return 'Flat Tea gave mega energy! Blazing movement speed across the disk!';
        case SpecialAbilityType.ANTIGLOBE_SPRAY:
          return 'Anti-Globe Spray released! All Globers on screen temporarily frozen!';
        case SpecialAbilityType.TURBO_SWATTER:
          return 'Carbon Turbo Swatter! Rapid swing cadence and extended swat reach!';
        case SpecialAbilityType.COIN_MAGNET:
          return 'Magnetic center online! Nearby relics and flat coins fly straight to Dominik!';
      }
    }
    switch (ability) {
      case SpecialAbilityType.GRAVITY_SHOCK:
        return 'Kulatá iluze kolabuje! Deska je fakt (0.00° zakřivení) — Globerům padá čelist!';
      case SpecialAbilityType.CURVED_ATTACK:
        return 'Používáme „zakřivení“ jen na plácačku — skrze pohádkové zdi i bodce!';
      case SpecialAbilityType.FLAT_TEA_BOOST:
        return 'Plochý čaj dodal obrovskou energii! Bleskové zrychlení pohybu na desce!';
      case SpecialAbilityType.ANTIGLOBE_SPRAY:
        return 'Antiglobe sprej rozprašen! Všichni Globerové na obrazovce dočasně znehybněli!';
      case SpecialAbilityType.TURBO_SWATTER:
        return 'Karbonová turbo plácačka! Blesková kadence úderů i delší dosah proti mouchám!';
      case SpecialAbilityType.COIN_MAGNET:
        return 'Magnetický střed zapnut! Všechny blízké relikvie a mince letí k Dominikovi!';
    }
  },
};
