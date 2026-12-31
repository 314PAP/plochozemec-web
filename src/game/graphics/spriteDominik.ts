import { DominikSkin } from "../../types/game";
export interface SkinFrameSpec {
  headTop: string[];
  faceRows: string[];
  torsoIdle: string[];
  torsoRun0: string[];
  torsoRun1: string[];
  torsoJump: string[];
  torsoSlap: string[];
  legsIdle: string[];
  legsRun0: string[];
  legsRun1: string[];
  legsJump: string[];
}

function defaultFace(): string[] {
  return [
    '..KssSSSSSSssK..',
    '..KWWKSSSSKWWK..',
    '..KSKSSSSSSKSK..',
    '...KKsSSSSsKK...',
  ];
}

function standardSpec(params: {
  headTop: string[];
  face: string[];
  chest: string;
  chestDetail: string;
  coat: string;
  coatDark: string;
  pants: string;
  pantsPair: string;
  bootTop: string;
  bootBot: string;
}): SkinFrameSpec {
  const { headTop, face, chest, chestDetail, coat, coatDark, pants, pantsPair, bootTop, bootBot } = params;
  const midDetail = chestDetail.padEnd(8, chest[0] ?? 'B').slice(0, 8);
  const c0 = chest.slice(0, 2);
  const c1 = chest.slice(-2);
  const p0 = pantsPair.slice(0, 2);
  const p1 = pantsPair.slice(-2);
  const bt0 = bootTop.slice(0, 4);
  const bt1 = bootTop.slice(-4);
  const bb0 = bootBot.slice(0, 4);
  const bb1 = bootBot.slice(-4);

  return {
    headTop,
    faceRows: face,
    torsoIdle: [
      `..K${chest}K..`,
      `.K${c0}${midDetail}${c1}K.`,
      `.KSK${midDetail}KSK.`,
      `..KK${coatDark}KK..`,
    ],
    torsoRun0: [
      `..K${chest}K..`,
      `.KSK${midDetail}${c1}K.`,
      `..KK${coat}KSK.`,
      `...K${coatDark}KK..`,
    ],
    torsoRun1: [
      `..K${chest}K..`,
      `.K${c0}${midDetail}KSK.`,
      `..KK${coat}KK..`,
      `...K${coatDark}K...`,
    ],
    torsoJump: [
      `.KKK${midDetail}KKK.`,
      `.KSK${midDetail}KSK.`,
      `..KK${coat}KK..`,
      `...K${coatDark}K...`,
    ],
    torsoSlap: [
      `..K${chest}KK.`,
      `.K${c0}${midDetail}SSKK`,
      `..KK${coat}KKKK`,
      `...K${coatDark}K...`,
    ],
    legsIdle: [
      `...K${pants}K...`,
      `...K${pantsPair}K...`,
      `...${bootTop}...`,
      `...${bootBot}...`,
    ],
    legsRun0: [
      `..K${p0}K....K${p1}K..`,
      `.${bt0}......${bt1}.`,
      `.${bb0}......${bb1}.`,
      '................',
    ],
    legsRun1: [
      `...K${p0}KKKK${p1}K...`,
      `...${bt0}....${bt1}...`,
      `...${bb0}..${bb1}...`,
      '................',
    ],
    legsJump: [
      `...K${pants}K...`,
      `...${bootTop}...`,
      `...${bootBot}...`,
      '................',
    ],
  };
}

export function buildSkinSpec(skin: DominikSkin): SkinFrameSpec {
  switch (skin) {
    case DominikSkin.CLASSIC:
      return standardSpec({
        headTop: ['....KKKKKKK.....', '...KCCCCCCCK....', '..KCCYCCCCcWWK..', '..KKKKKKKKKKKK..'],
        face: defaultFace(),
        chest: 'BBCCCCCCBB',
        chestDetail: 'CCYYYYCC',
        coat: 'cCCCCCCc',
        coatDark: 'bCCCCCCb',
        pants: 'BBBBBBBB',
        pantsPair: 'BB....BB',
        bootTop: 'KDDK..KDDK',
        bootBot: 'KddK..KddK',
      });
    case DominikSkin.CARPENTER_APPRENTICE:
      return standardSpec({
        headTop: ['....KKKKKKK.....', '...KYYYYLLYK....', '..KYYYYYYYYYK...', '.KKKKKKKKKKKKK..'],
        face: defaultFace(),
        chest: 'OOYYYYYYOO',
        chestDetail: 'BBCCCCBB',
        coat: 'BCCCCCCB',
        coatDark: 'bBBBBBBb',
        pants: 'BBBBBBBB',
        pantsPair: 'BB....BB',
        bootTop: 'KDDK..KDDK',
        bootBot: 'KyyK..KyyK',
      });
    case DominikSkin.CONSPIRACY_THEORIST:
      return standardSpec({
        headTop: ['.......KK.......', '......KmMK......', '....KKmWWmKK....', '...KMMmMMmMMK...'],
        face: ['..KMWWMMMMWWMK..', '..KKKKKKKKKKKK..', '..KSKKKssKKKSK..', '...KKsSSSSsKK...'],
        chest: 'GGmmmmmmGG',
        chestDetail: 'GNNNNNNG',
        coat: 'GnnnnnnG',
        coatDark: 'gGGGGGGg',
        pants: 'NNNNNNNN',
        pantsPair: 'NN....NN',
        bootTop: 'KMMK..KMMK',
        bootBot: 'KddK..KddK',
      });
    case DominikSkin.TURBO_SWATTER_PRO:
      return standardSpec({
        headTop: ['....KK.KK.KK....', '...KDDKDDKDDK...', '..KRRRRYYRRRRK..', '..KKKKKKKKKKKK..'],
        face: defaultFace(),
        chest: 'RRRRYYRRRR',
        chestDetail: 'RRLLLLRR',
        coat: 'rRRRRRRr',
        coatDark: 'rYYYYYYr',
        pants: 'NNNNNNNN',
        pantsPair: 'NN....NN',
        bootTop: 'KRRK..KRRK',
        bootBot: 'KYYK..KYYK',
      });
    case DominikSkin.ICE_WALL_SCOUT:
      return {
        headTop: ['....KKKKKKKK....', '...KDDDDDDDDK...', '..KDDWWWWWWDDK..', '..KDDKKKKKKKKK..'],
        faceRows: ['.KDKssSSSSssKDK.', '.KDKWWKSSKWWKDK.', '.KDKsSSSSSSsKDK.', '..KKIIIIIIIIKK..'],
        torsoIdle: ['..KBBBBWWBBBBK..', '.KBBIIIYYIIIBBK.', '.KSKIIIIIIIIKSK.', '..KKIIcCCcIIKK..'],
        torsoRun0: ['..KBBBBWWBBBBK..', '.KSKIIIYYIIIBBK.', '..KKIIIIIIIIKSK.', '...KIIcCCcIIKK..'],
        torsoRun1: ['..KBBBBWWBBBBK..', '.KBBIIIYYIIIKSK.', '..KKIIIIIIIIKK..', '...KIIcCCcIIK...'],
        torsoJump: ['.KKKBBBBBBBBKKK.', '.KSKIIIYYIIIKSK.', '..KKIIIIIIIIKK..', '...KBBBBBBBBK...'],
        torsoSlap: ['..KBBBBWWBBBBKK.', '.KBBIIIYYIIIISSK', '..KKIIIIIIIIKKKK', '...KIIcCCcIIK...'],
        legsIdle: ['...KBBBBBBBBK...', '...KBB....BBK...', '..KIIK....KIIK..', '..KccK....KccK..'],
        legsRun0: ['..KBBK....KBBK..', '.KIIK......KIIK.', '.KccK......KccK.', '................'],
        legsRun1: ['...KBBKKKKBBK...', '...KII....IIK...', '...KccK..KccK...', '................'],
        legsJump: ['...KBBBBBBBBK...', '..KIIK....KIIK..', '..KccK....KccK..', '................'],
      };
    case DominikSkin.PENGUIN_INFILTRATOR:
      return {
        headTop: ['....KKKKKKKK....', '...KNNNNNNNNK...', '..KNNWWWWWWNNK..', '..KNNKKKKKKNNK..'],
        faceRows: ['..KNNssSSssNNK..', '..KNWKSOOSKWNK..', '..KNNWOOOOWNNK..', '...KKWWWWWWKK...'],
        torsoIdle: ['..KNNWWWWWWNNK..', '.KNNKWWWWWWKNNK.', '.KNnKWWCCWWKnNK.', '..KKNWWWWWWNNK..'],
        torsoRun0: ['..KNNWWWWWWNNK..', '.KNnKWWWWWWKNNK.', '..KKNWWCCWWKnNK.', '...KNWWWWWWNNK..'],
        torsoRun1: ['..KNNWWWWWWNNK..', '.KNNKWWWWWWKnNK.', '..KKNWWCCWWKKK..', '...KNWWWWWWNNK..'],
        torsoJump: ['.KKKNNNNNNNNKKK.', '.KNnKWWWWWWKnNK.', '..KKNWWCCWWKKK..', '...KNNNNNNNNK...'],
        torsoSlap: ['..KNNWWWWWWNNKK.', '.KNNKWWWWWWKKOOK', '..KKNWWCCWWKKKKK', '...KNWWWWWWNNK..'],
        legsIdle: ['...KNNNNNNNNK...', '...KNN....NNK...', '..KOOK....KOOK..', '..KyyK....KyyK..'],
        legsRun0: ['..KNNK....KNNK..', '.KOOK......KOOK.', '.KyyK......KyyK.', '................'],
        legsRun1: ['...KNNKKKKNNK...', '...KOO....OOK...', '...KyyK..KyyK...', '................'],
        legsJump: ['...KNNNNNNNNK...', '..KOOK....KOOK..', '..KyyK....KyyK..', '................'],
      };
    case DominikSkin.DOME_GUARDIAN:
      return standardSpec({
        headTop: ['.....KKKKKK.....', '....KCCCCCCK....', '...KCCWWWWCCK...', '..KPPPPCCPPPPK..'],
        face: defaultFace(),
        chest: 'PPPPCCPPPP',
        chestDetail: 'CCCCCC',
        coat: 'pPPPPPPp',
        coatDark: 'pNNNNNNp',
        pants: 'NNNNNNNN',
        pantsPair: 'NN....NN',
        bootTop: 'KCCK..KCCK',
        bootBot: 'KccK..KccK',
      });
    case DominikSkin.CYBER_CARTOGRAPHER:
      return standardSpec({
        headTop: ['....KKKKKKKK..K.', '...KnnnnnnnnKKEK', '..KnEEEEEEEEEnKK', '..KKKKKKKKKKKK..'],
        face: ['..KnnSSSSSSnnK..', '..KKEEEEEEEEKK..', '..KKECCWWCCEEK..', '...KKsSSSSsKK...'],
        chest: 'nnEEEEEEEn',
        chestDetail: 'nCCCCCCn',
        coat: 'nMMMMMMn',
        coatDark: 'nNNNNNNn',
        pants: 'nnnnnnnn',
        pantsPair: 'nn....nn',
        bootTop: 'KEEK..KEEK',
        bootBot: 'KccK..KccK',
      });
    case DominikSkin.ENLIGHTENED_FLAT_EARTHER:
      return standardSpec({
        headTop: ['..KK..KKKK..KK..', '..KYYKYYYYKYYK..', '..KYYLLWWLLYYK..', '..KKKKKKKKKKKK..'],
        face: defaultFace(),
        chest: 'WWWWYYWWWW',
        chestDetail: 'CCCCCC',
        coat: 'WYYYYYYW',
        coatDark: 'LWWWWWWL',
        pants: 'YYYYYYYY',
        pantsPair: 'YY....YY',
        bootTop: 'KYYK..KYYK',
        bootBot: 'KyyK..KyyK',
      });
    case DominikSkin.EMPEROR_OF_THE_DISK:
      return standardSpec({
        headTop: ['..KK.KKYYKK.KK..', '..KYKFCCCCFKYK..', '..KYYFFFFFFYYK..', '..KKKKKKKKKKKK..'],
        face: defaultFace(),
        chest: 'FFYYYYYYFF',
        chestDetail: 'FFCCCCFF',
        coat: 'pFFFFFFp',
        coatDark: 'pYYYYYYp',
        pants: 'pppppppp',
        pantsPair: 'pp....pp',
        bootTop: 'KYYK..KYYK',
        bootBot: 'KFFK..KFFK',
      });
  }
}
