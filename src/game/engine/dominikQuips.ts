import { GameLocale } from '../../i18n/locale';
import { pickFromShuffleBag } from './shuffleBag';

const COMBO_QUIPS_CS = [
  'Bum! Deska je rovná!',
  'Plácačka nezahálí!',
  'Šup tam s další koulí!',
  'Vodováha nelže!',
  'Jde mi to jak po másle!',
  'Rovně jak od pravítka!',
  'Další mýtus v kapse!',
  'Pěkná rána pod kopulí!',
  'Takhle se měří terén!',
  'Prach se ani neusadil!',
  'Jeden švih za druhým!',
  'Hustota drží tempo!',
  'Čistá práce, žádná koule!',
  'Plochý rytmus jede dál!',
];
const COMBO_QUIPS_EN = [
  'Boom! The disk is flat!',
  'Swatter on fire!',
  'Another globe flattened!',
  'Spirit level never lies!',
  'Too smooth to curve!',
  'Straight as a ruler!',
  'Another myth debunked!',
  'Clean bop under the dome!',
  'Textbook flat timing!',
  'Barely broke a sweat!',
  'Combo keeps rolling flat!',
  'Density sets the pace!',
  'Crisp slap, zero spin!',
  'Flat rhythm going strong!',
];

const CHECKPOINT_QUIPS_CS = [
  'Tady si zapíchnu vlajku!',
  'Uloženo pod kopulí!',
  'Skvělý výhled na hranu!',
  'Chvíle oddechu na rovině!',
  'Záchytný bod jištěn!',
  'Mapa aktualizována!',
  'Pevná půda pod nohama!',
  'Ideální místo na svačinu!',
];
const CHECKPOINT_QUIPS_EN = [
  'Planting my flag here!',
  'Saved under the dome!',
  'Great view of the edge!',
  'Cozy level pit stop!',
  'Checkpoint locked in!',
  'Flat map updated!',
  'Solid ground secured!',
  'Prime snack break spot!',
];

const RESPAWN_QUIPS_CS = [
  'Au, skoro jsem spadl za okraj!',
  'Záchrana před antarktickou propastí!',
  'Příště si víc odskočím!',
  'Uf, tohle bylo těsné!',
  'Zpátky na pevnou desku!',
  'Hustota mě podržela!',
  'Ledová stěna volá, pozor!',
  'Nový rozběh, čistá hlava!',
];
const RESPAWN_QUIPS_EN = [
  'Whoa, almost fell off the edge!',
  'Saved from the ice abyss!',
  'Next time I jump higher!',
  'Phew, that was close!',
  'Back on solid disk!',
  'Buoyancy caught me!',
  'Watch that icy drop!',
  'Fresh run-up, steady focus!',
];

const PORTAL_QUIPS_CS = [
  'Cesta je volná! Do portálu!',
  'Všichni poučeni, hurá dál!',
  'Portál svítí — vzhůru do dalšího světa!',
  'Hotovo! Horizont je čistý!',
  'Mise splněna, skočíme si domů!',
  'Další mapa čeká za branou!',
];
const PORTAL_QUIPS_EN = [
  'Path clear! To the portal!',
  'Everyone enlightened, onwards!',
  'Portal lit — onto the next world!',
  'Done! Horizon looks spotless!',
  'Mission clear, jump right in!',
  'Next map awaits beyond the gate!',
];

const COIN_QUIPS_CS = [
  'Cink! Výzkum se sám nezaplatí!',
  'Zlatá deska do sbírky!',
  'Takhle se cinká pravda!',
  'Další lesklý důkaz!',
  'Do kasy na vodováhy!',
  'Plochá mince, plná radost!',
  'Sbírka pěkně roste!',
  'Slušný úlovek!',
];
const COIN_QUIPS_EN = [
  'Ching! Research funds itself!',
  'Golden disk for the stash!',
  'That sounds like truth!',
  'Another shiny clue!',
  'Into the level fund!',
  'Flat coin, full joy!',
  'Collection growing nicely!',
  'Sweet pickup!',
];

function pick(poolKey: string, listCs: string[], listEn: string[]): string {
  return GameLocale.isEnglish
    ? pickFromShuffleBag(`en_q_${poolKey}`, listEn)
    : pickFromShuffleBag(`cs_q_${poolKey}`, listCs);
}

export const DominikQuips = {
  combo(_seed = 0): string {
    return pick('combo', COMBO_QUIPS_CS, COMBO_QUIPS_EN);
  },
  checkpoint(_seed = 0): string {
    return pick('checkpoint', CHECKPOINT_QUIPS_CS, CHECKPOINT_QUIPS_EN);
  },
  respawn(_seed = 0): string {
    return pick('respawn', RESPAWN_QUIPS_CS, RESPAWN_QUIPS_EN);
  },
  portal(_seed = 0): string {
    return pick('portal', PORTAL_QUIPS_CS, PORTAL_QUIPS_EN);
  },
  coin(_seed = 0): string {
    return pick('coin', COIN_QUIPS_CS, COIN_QUIPS_EN);
  },
};
