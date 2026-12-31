import { LevelDefinition, Signpost } from '../../../types/game';
import { GameLocale } from '../../../i18n/locale';

export interface LevelCopy {
  title: string;
  subtitle: string;
  intro: string;
}

export interface SignCopy {
  title: string;
  message: string;
}

const LEVELS_EN: Record<string, LevelCopy> = {
  world_1: {
    title: "1. World's Edge",
    subtitle: 'Meadows of the Flat Horizon',
    intro:
      'Flat Earth is a bare fact! Things fall by density, not magic. Explore the upper ledges and slap confused Globers!',
  },
  world_2: {
    title: '2. The Ice Wall',
    subtitle: 'Antarctic Ocean Barrier',
    intro:
      'This wall holds every ocean inside the plate. Climb the icy ledges for secret passes and watch the slick ice!',
  },
  world_3: {
    title: '3. Glass Ocean',
    subtitle: 'Mirror Surface Without Curve',
    intro:
      'Water always seeks a level — basic fact! Hop across mirror islands and swat down flying drones!',
  },
  world_4: {
    title: "4. Foucault's Lab",
    subtitle: 'Round Fairy-Tale Factory',
    intro:
      'Here they glue magnets and fisheye lenses to fool naive Globers. Smash the illusion across both floors!',
  },
  world_5: {
    title: '5. Hollywood Studio 1969',
    subtitle: 'Fake Moon Landing Set',
    intro:
      'This is where they filmed the Moon landing! The flag flutters in AC draft — climb up to the studio catwalks!',
  },
  world_6: {
    title: '6. Bermuda Triangle',
    subtitle: 'Flat Compass Anomaly',
    intro:
      'Planes vanish here when pilots forget the flat map! Leap across swirling vortex clouds!',
  },
  world_7: {
    title: '7. Penguin Fortress',
    subtitle: 'Secret Antarctic Base',
    intro:
      'Penguins run their headquarters here with telescopes and NASA contracts. Slip past the guard decks!',
  },
  world_8: {
    title: '8. Perspective Tower',
    subtitle: 'Ascent Over Flat Horizon',
    intro:
      'The horizon always rises to eye level and stays flat — bare fact! Climb the tower elevators!',
  },
  world_9: {
    title: '9. Satellite Depot',
    subtitle: 'Balloon Satellite Factory',
    intro:
      'Space satellites? Bigger joke than a spinning ball! Everyone knows they hang from helium balloons and towers.',
  },
  world_10: {
    title: '10. Hyperborea',
    subtitle: 'Magnetic Center of the Disk',
    intro:
      'At the northern center stands black magnetic mountain Rupes Nigra — the hub of the disk and every compass!',
  },
  world_11: {
    title: '11. The Firmament Dome',
    subtitle: 'Under the Glass Sky',
    intro:
      'A solid vault keeps our air inside — simple physics! Glide in low density up the cloud stairs!',
  },
  world_12: {
    title: '12. Star Projector Room',
    subtitle: 'Firmament Control Hub',
    intro:
      'Constellations and eclipses are switched right here! Climb across the projectors to the ceiling of the world!',
  },
  world_13: {
    title: '13. Sun & Moon Engine',
    subtitle: 'Circular Drive Above the Disk',
    intro:
      'The Sun is a small local spotlight circling above the equator! Fight across geared walkways and stop the illusion!',
  },
  world_14: {
    title: '14. Underground Cartography',
    subtitle: 'Gleason Disk Map Vault',
    intro:
      'They hide the original UN azimuthal map down here! Ascend through the vault and expose flight routes!',
  },
  world_15: {
    title: '15. Silicon Zone',
    subtitle: 'Lost Land Beyond the Ice Wall',
    intro:
      'Beyond Antarctica lie giant silicon plateaus and hidden continents left off every globe!',
  },
  world_16: {
    title: '16. Rim Frontier',
    subtitle: 'Final Meters Before the Void',
    intro:
      'Here the glass dome meets the edge of the disk! Save the last Globers and challenge Supreme Firmament!',
  },
  bonus_1: {
    title: 'Bonus I: Captain NASA',
    subtitle: 'CGI Marble Producer',
    intro:
      'Captain NASA tosses blue Photoshop marbles! Use the upper platforms, reflect satellites, and slap him!',
  },
  bonus_2: {
    title: 'Bonus II: Director Kubrick',
    subtitle: 'Moon Stage Arena',
    intro:
      'The studio director is rolling another take! Dodge spotlights, hop on the camera crane, and shut down production!',
  },
  bonus_3: {
    title: 'Bonus III: Ice Guardian',
    subtitle: 'Antarctic Mech-Penguin',
    intro:
      'The armored chief penguin guards the ocean rim. Leap over ice waves onto the center bridge and swat him!',
  },
  bonus_4: {
    title: 'Bonus IV: The Great Globe',
    subtitle: 'Round Myth Charlatan',
    intro:
      'The round charlatan hides behind a meridian shield! Climb the high ledges, reflect his orb, and strike!',
  },
  bonus_5: {
    title: 'Bonus V: Mercator',
    subtitle: 'Master of Warped Maps',
    intro:
      "Mercator stretched Greenland to Africa's size to hide the flat disk! Ride the lift and parry his charge!",
  },
  bonus_6: {
    title: 'Bonus VI: Supreme Firmament',
    subtitle: 'Final Flat-Fact Denier',
    intro:
      'The last defender of spinning-ball nonsense! Reflect barrages from every tier and end the globe myth!',
  },
};

const SIGNPOSTS_EN: Record<string, SignCopy> = {
  w1_s1: {
    title: 'Fact #1: Flat Disk',
    message: 'Globers think they hurtle through space at 67,000 mph without spilling tea. Haha!',
  },
  w1_s2: {
    title: 'Swatter Tip',
    message: "Slap the golden Glober — use his 'curvature' myth to smash straight through that wall!",
  },
  w1_s3: {
    title: 'Upper Outlook',
    message: 'The bounce pad launches you to the clouds where a Trophy and Compass await!',
  },
  w2_s1: {
    title: 'Antarctic Patrol',
    message: 'Penguins are actually undercover agents with radios watching the edge!',
  },
  w2_s2: {
    title: 'Gravity Shock',
    message: 'Slap the purple Glober to slow down every enemy on the disk!',
  },
  w2_s3: {
    title: 'Wall Shortcut',
    message: 'Hit the ice spring to soar across the clouds straight toward the portal!',
  },
  w3g_s1: {
    title: 'Suez Canal',
    message: '100 miles of flat canal with zero locks for planetary curvature!',
  },
  w3g_s2: {
    title: 'Sky Path',
    message: 'Clouds above the sea fade fast — keep moving!',
  },
  w4_s1: {
    title: 'Optical Illusion',
    message: "Ships don't sink behind a curve — they shrink by perspective!",
  },
  w4_s2: {
    title: "Foucault's Trick",
    message: "The pendulum doesn't spin with Earth — there's a hidden magnet under the floor!",
  },
  w4_s3: {
    title: 'Lab Archive',
    message: 'Extra energy and tinfoil supplies are stashed on the upper shelves.',
  },
  w5_s1: {
    title: 'Stage #19',
    message: 'Who forgot the studio spotlight on? The Moon shines with its own light!',
  },
  w5_s2: {
    title: 'Stunt Wires',
    message: 'Low dome density lets you leap high onto the studio rafters!',
  },
  w6_s1: {
    title: 'Magnetic Glitch',
    message: 'Compasses spin wild — a giant illusion coil sits beneath the sea!',
  },
  w6_s2: {
    title: 'Vortex Shield',
    message: 'High ledges hide both the Dome Shield and Anti-Globe Spray!',
  },
  w7_s1: {
    title: 'Guard Shift',
    message: 'Every penguin carries a staff ID badge and a GPS jammer!',
  },
  w7_s2: {
    title: 'Ice Fortress',
    message: 'The bounce pad before the gap launches you straight to the cloud bridge.',
  },
  w8_s1: {
    title: 'Vanishing Point',
    message: 'Train tracks converge in the distance, yet nobody claims they curve into a ball!',
  },
  w8_s2: {
    title: 'Twin Tower Tiers',
    message: 'Valuable boosts rest on both the high cloud and lower ledge.',
  },
  w9_s1: {
    title: 'Balloon Program',
    message: "The world's biggest helium buyer isn't a party store — it's a space agency!",
  },
  w9_s2: {
    title: 'Assembly Catwalk',
    message: 'A Turbo Swatter hangs above the laser — drop drones in one hit!',
  },
  w10_s1: {
    title: 'Rupes Nigra',
    message: 'Every compass needle points right here to the center of the plate!',
  },
  w10_s2: {
    title: 'Magnetic Coil',
    message: 'A dome crystal and compass float above the icy spikes.',
  },
  w11_s1: {
    title: 'Glass Ceiling',
    message: 'Sun and Moon circle just a few thousand miles above us like chandeliers!',
  },
  w11_s2: {
    title: 'Firmament Shards',
    message: 'True vault crystals glow atop the cloud ladder.',
  },
  w12_s1: {
    title: 'Star Control',
    message: 'Stars are tiny LED lights mounted directly into the glass dome!',
  },
  w12_s2: {
    title: 'Cosmic Projector',
    message: 'The spring at the ice edge boosts you to the upper constellation deck.',
  },
  w13_s1: {
    title: 'Local Spotlight',
    message: 'If the Sun were gigantic and distant, it would light the whole disk at once!',
  },
  w13_s2: {
    title: 'Orbital Gear',
    message: 'Magnetic Disk and Turbo Swatter wait right above the lasers.',
  },
  w14_s1: {
    title: 'Flight Routes',
    message: 'Why do emergency landings only make sense on a flat map? Grab a ruler!',
  },
  w14_s2: {
    title: 'Secret Shelf',
    message: 'A solid dome crystal gleams above the second wall.',
  },
  w15_s1: {
    title: 'Hidden Continents',
    message: 'Another ring of oceans lies beyond the ice circle — welcome to the backup disk!',
  },
  w15_s2: {
    title: 'Silicon Core',
    message: 'The bounce pad launches you onto the upper cloud path over the abyss.',
  },
  w16_s1: {
    title: 'Final Edge',
    message: 'Supreme Firmament himself rules just beyond this portal!',
  },
  w16_s2: {
    title: 'Final Gear',
    message: 'Grab the Truth Trophy and Dome Shield — it gets windy at the edge!',
  },
  b1_s1: {
    title: 'Boss Tactic',
    message: 'Swat incoming satellites — reflect them straight back at Captain NASA!',
  },
  b1_s2: {
    title: 'Air Superiority',
    message: 'Bounce pads launch you to the clouds right at boss altitude!',
  },
  b2s_s1: {
    title: 'Take 69',
    message: 'The camera crane glides under the ceiling — prime counter-attack spot!',
  },
  b2s_s2: {
    title: 'Lighting Catwalk',
    message: 'A tinfoil hat and turbo swatter hide on the side backdrops.',
  },
  b3i_s1: {
    title: 'Ice Waves',
    message: "The center wooden bridge isn't slippery — perfect for dodging ice waves!",
  },
  b3i_s2: {
    title: 'Penguin Armor',
    message: 'Drop from the lift platform to swat the boss from above.',
  },
  b4_s1: {
    title: 'Tactic: Reflect Orbs',
    message: 'The Great Globe wears a meridian shield! Swat his orb back, then strike up close!',
  },
  b4_s2: {
    title: 'High Cover',
    message: 'Upper side ledges hold power-ups and a clear line of reflection.',
  },
  b5_s1: {
    title: 'Tactic: Parry Charge',
    message: 'When Mercator glows red and rushes, swat him mid-charge to stun for 3s!',
  },
  b5_s2: {
    title: 'Center Spring',
    message: 'Use the center bounce pad to clear swoop attacks and reach top clouds.',
  },
  b6_s1: {
    title: 'Tactic: Break Dome',
    message: 'Reflect volley orbs! In Phase III (3 HP), reflect 2 projectiles to crack the dome!',
  },
  b6_s2: {
    title: 'Royal Galleries',
    message: 'Twin bounce pads lift you onto upper clouds safe from floor traps.',
  },
};

export function getLocalizedLevelTitle(level: LevelDefinition, isEnglish = GameLocale.isEnglish): string {
  return isEnglish ? LEVELS_EN[level.id]?.title ?? level.title : level.title;
}

export function getLocalizedLevelSubtitle(level: LevelDefinition, isEnglish = GameLocale.isEnglish): string {
  return isEnglish ? LEVELS_EN[level.id]?.subtitle ?? level.subtitle : level.subtitle;
}

export function getLocalizedLevelIntro(level: LevelDefinition, isEnglish = GameLocale.isEnglish): string {
  return isEnglish ? LEVELS_EN[level.id]?.intro ?? level.conspiracyIntro : level.conspiracyIntro;
}

export function getLocalizedSignTitle(sign: Signpost, isEnglish = GameLocale.isEnglish): string {
  return isEnglish ? SIGNPOSTS_EN[sign.id]?.title ?? sign.title : sign.title;
}

export function getLocalizedSignMessage(sign: Signpost, isEnglish = GameLocale.isEnglish): string {
  return isEnglish ? SIGNPOSTS_EN[sign.id]?.message ?? sign.message : sign.message;
}

export function getLocalizedLevelTitleById(
  levelId: string,
  fallback: string,
  isEnglish = GameLocale.isEnglish
): string {
  return isEnglish ? LEVELS_EN[levelId]?.title ?? fallback : fallback;
}
