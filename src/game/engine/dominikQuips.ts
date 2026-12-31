import { GameLocale } from '../../i18n/locale';

const COMBO_QUIPS_CS = [
  'Bum! Deska je rovná!',
  'Plácačka nezahálí!',
  'Šup tam s další koulí!',
  'Vodováha nelže!',
  'Jde mi to jak po másle!',
];
const COMBO_QUIPS_EN = [
  'Boom! The disk is flat!',
  'Swatter on fire!',
  'Another globe flattened!',
  'Spirit level never lies!',
  'Too smooth to curve!',
];

const CHECKPOINT_QUIPS_CS = [
  'Tady si zapíchnu vlajku!',
  'Uloženo pod kopulí!',
  'Skvělý výhled na hranu!',
];
const CHECKPOINT_QUIPS_EN = [
  'Planting my flag here!',
  'Saved under the dome!',
  'Great view of the edge!',
];

const RESPAWN_QUIPS_CS = [
  'Au, skoro jsem spadl za okraj!',
  'Záchrana před antarktickou propastí!',
  'Příště si víc odskočím!',
];
const RESPAWN_QUIPS_EN = [
  'Whoa, almost fell off the edge!',
  'Saved from the ice abyss!',
  'Next time I jump higher!',
];

const PORTAL_QUIPS_CS = [
  'Cesta je volná! Do portálu!',
  'Všichni poučeni, hurá dál!',
];
const PORTAL_QUIPS_EN = [
  'Path clear! To the portal!',
  'Everyone enlightened, onwards!',
];

const COIN_QUIPS_CS = [
  'Cink! Výzkum se sám nezaplatí!',
  'Zlatá deska do sbírky!',
  'Takhle se cinká pravda!',
];
const COIN_QUIPS_EN = [
  'Ching! Research funds itself!',
  'Golden disk for the stash!',
  'That sounds like truth!',
];

function pick(listCs: string[], listEn: string[], seed: number): string {
  const list = GameLocale.isEnglish ? listEn : listCs;
  return list[Math.abs(Math.floor(seed)) % list.length];
}

export const DominikQuips = {
  combo(seed: number): string {
    return pick(COMBO_QUIPS_CS, COMBO_QUIPS_EN, seed);
  },
  checkpoint(seed: number): string {
    return pick(CHECKPOINT_QUIPS_CS, CHECKPOINT_QUIPS_EN, seed);
  },
  respawn(seed: number): string {
    return pick(RESPAWN_QUIPS_CS, RESPAWN_QUIPS_EN, seed);
  },
  portal(seed: number): string {
    return pick(PORTAL_QUIPS_CS, PORTAL_QUIPS_EN, seed);
  },
  coin(seed: number): string {
    return pick(COIN_QUIPS_CS, COIN_QUIPS_EN, seed);
  },
};
