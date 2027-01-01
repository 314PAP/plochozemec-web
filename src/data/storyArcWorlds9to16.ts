import { WorldStoryScript } from './storyTypes';

export const STORY_WORLDS_9_TO_16: WorldStoryScript[] = [
  {
    levelId: 'world_9',
    chapterCz: 'Satelity a SDR signál',
    chapterEn: 'Satellites & SDR',
    collectible: { id: 'rel_sdr_rx', icon: '📡', nameCz: 'SDR přijímač', nameEn: 'SDR receiver', factCz: 'Dopplerův posun signálu lze zachytit doma na anténu z obou polokoulí.', factEn: 'Doppler frequency shift can be recorded at home with an antenna from both hemispheres.' },
    enemyLabelCz: 'Duch signálu',
    enemyLabelEn: 'Signal Ghost',
    startLines: [
      { speakerCz: 'Radioamatér', speakerEn: 'Ham Operator', portrait: '📡', accent: '#00E5FF', tag: 'obs', textCz: 'Poslechni si živé SDR záznamy a Dopplerův posun — porovnáváme družice i balóny.', textEn: 'Hear live SDR and Doppler logs — comparing satellite orbits with balloon relays.' },
      { speakerCz: 'Dominik', speakerEn: 'Dominik', portrait: '🏓', accent: '#FFD600', tag: 'obs', textCz: 'Žádné hádky naslepo — tady měříme frekvenci v čase!', textEn: 'No blind guessing — here we measure frequency over time!' },
    ],
    endLines: [
      { speakerCz: 'Radioamatér', speakerEn: 'Ham Operator', portrait: '📡', accent: '#7DFF9C', textCz: 'Super! Skutečný záznam z obou polokoulí se dá vždy ověřit znovu.', textEn: 'Awesome! Real recordings from both hemispheres can always be re-checked.' },
    ],
    checkpointFactCz: 'Pozorování: rychlý zdroj rádiového signálu plynule mění ladění (Dopplerův jev).',
    checkpointFactEn: 'Observation: a fast-moving radio source shifts pitch smoothly (Doppler effect).',
  },
  {
    levelId: 'world_10',
    chapterCz: 'Hyperborea a tradice',
    chapterEn: 'Hyperborea & Traditions',
    collectible: { id: 'rel_cosmo_sketch', icon: '📜', nameCz: 'Kosmologický náčrt', nameEn: 'Cosmology sketch', factCz: 'Od Gleasonova disku po védské i antické představy — každá tradice má vlastní jazyk.', factEn: 'From Gleason discs to Vedic and ancient cosmologies — each tradition speaks its own language.' },
    startLines: [
      { speakerCz: 'Kronikář', speakerEn: 'Chronicler', portrait: '📜', accent: '#E0BDFF', tag: 'belief', textCz: 'Tady se potkává Gleasonův disk, magnetický střed i védské a další staré kosmologie.', textEn: 'Here meet the Gleason disc, magnetic centre, Vedic and other historic cosmologies.' },
      { speakerCz: 'Dominik', speakerEn: 'Dominik', portrait: '🏓', accent: '#FFD600', tag: 'story', textCz: 'Slušně rozeznávejme kulturní tradici, víru a fyzikální měření.', textEn: 'Let’s respectfully separate cultural tradition, belief, and physical measurement.' },
    ],
    endLines: [
      { speakerCz: 'Kronikář', speakerEn: 'Chronicler', portrait: '📜', accent: '#7DFF9C', textCz: 'Znát historii lidských obrazů světa učí pokoře i respektu.', textEn: 'Knowing how humans pictured the cosmos teaches humility and respect.' },
    ],
    checkpointFactCz: 'Víra a tradice: staré mapy a mýty nejsou všechny pokusem o stejný typ měření.',
    checkpointFactEn: 'Belief & tradition: ancient maps and myths were not all aiming at the same type of measurement.',
  },
  {
    levelId: 'world_11',
    chapterCz: 'Kopule a raqia',
    chapterEn: 'Dome & Raqia',
    collectible: { id: 'rel_translation_note', icon: '📖', nameCz: 'Poznámka k překladu', nameEn: 'Translation note', factCz: 'Hebrejské „raqia“ v Gen 1:6–8 někteří překládají jako pevnou klenbu, jiní jako rozprostřenou oblohu.', factEn: 'Hebrew “raqia” in Gen 1:6–8 is read as solid vault by some and open expanse by others.' },
    startLines: [
      { speakerCz: 'Čtenář A', speakerEn: 'Reader A', portrait: '📖', accent: '#D2A8FF', tag: 'text', textCz: 'Genesis 1:6–8 a Jób 38 čtu jako pevnou klenbu nad vodami.', textEn: 'I read Genesis 1:6–8 and Job 38 as a solid vault above the waters.' },
      { speakerCz: 'Čtenář B', speakerEn: 'Reader B', portrait: '☁️', accent: '#5CEEFF', tag: 'text', textCz: 'Já vidím spíš rozprostření či ionosféru — a někdo jiný nekonečnou rovinu bez kopule.', textEn: 'I see an expanse or ionosphere — and others see an infinite plane with no dome.' },
      { speakerCz: 'Dominik', speakerEn: 'Dominik', portrait: '🏓', accent: '#FFD600', tag: 'story', textCz: 'Skvělé, že spolu mluvíte klidně — i bez shody na jednom překladu!', textEn: 'Glad you can disagree kindly — even without agreeing on one translation!' },
    ],
    endLines: [
      { speakerCz: 'Čtenář A', speakerEn: 'Reader A', portrait: '📖', accent: '#7DFF9C', textCz: 'Porovnat stereoma, firmamentum i moderní překlady hodně napoví.', textEn: 'Comparing stereoma, firmamentum, and modern wording explains a lot.' },
    ],
    checkpointFactCz: 'Výklad textu: význam starověkého slova vždy čti v kontextu žánru a překladu.',
    checkpointFactEn: 'Text reading: always read an ancient word in context of its genre and translation.',
  },
  {
    levelId: 'world_12',
    chapterCz: 'Hvězdný projektor',
    chapterEn: 'Star Projector',
    collectible: { id: 'rel_celestial_theo', icon: '✨', nameCz: 'Hvězdný teodolit', nameEn: 'Celestial theodolite', factCz: 'Polárka na severu a Sigma Octantis na jihu dávají jasný test poloh a drah hvězd.', factEn: 'Polaris north and Sigma Octantis south provide clear checks of star positions and trails.' },
    startLines: [
      { speakerCz: 'Hvězdář', speakerEn: 'Stargazer', portrait: '✨', accent: '#5CEEFF', tag: 'obs', textCz: 'Na severu se hvězdy točí kolem Polárky, na jihu kolem Sigma Octantis opačně.', textEn: 'Northern stars wheel around Polaris; southern ones around Sigma Octantis the other way.' },
      { speakerCz: 'Host z Kotle', speakerEn: 'Kotel Guest', portrait: '🔄', accent: '#FFE875', tag: 'model', textCz: 'Dřív jsem bránil jinou představu — teď vidím rozdíl mezi tvarem a pohybem (geocentrickou sférou).', textEn: 'I used to hold a different model — now I separate shape from motion (geocentric sphere).' },
      { speakerCz: 'Dominik', speakerEn: 'Dominik', portrait: '🏓', accent: '#7DFF9C', tag: 'story', textCz: 'Změnit názor po novém pozorování je znak síly. Respekt!', textEn: 'Changing your view after seeing new evidence takes strength. Respect!' },
    ],
    endLines: [
      { speakerCz: 'Host z Kotle', speakerEn: 'Kotel Guest', portrait: '🔄', accent: '#7DFF9C', textCz: 'Díky, že se tu dá říct „přehodnotil jsem to“ bez posměchu.', textEn: 'Thanks for making it safe to say “I reconsidered” without mockery.' },
    ],
    checkpointFactCz: 'Pozorování: dva lidé na opačných polokoulích vidí rozdílné nebeské póly zároveň.',
    checkpointFactEn: 'Observation: observers in opposite hemispheres see different celestial poles at once.',
  },
  {
    levelId: 'world_13',
    chapterCz: 'Stroj Slunce a Měsíce',
    chapterEn: 'Sun & Moon Engine',
    collectible: { id: 'rel_terminator_map', icon: '🌗', nameCz: 'Mapa terminátoru', nameEn: 'Terminator chart', factCz: 'Rozhraní dne a noci (terminátor) přesně prověří lokální i vzdálené Slunce.', factEn: 'The day/night terminator sharply tests local-sun vs distant-sun models.' },
    startLines: [
      { speakerCz: 'Teoložka', speakerEn: 'Theologian', portrait: '🌗', accent: '#D2A8FF', tag: 'text', textCz: 'Jedni čtou „Země před Sluncem“ doslova; jiní křesťané přijímají glóbus a čtou Genesis poeticky.', textEn: 'Some read Earth-before-Sun literally; other Christians accept a globe and read Genesis poetically.' },
      { speakerCz: 'Dominik', speakerEn: 'Dominik', portrait: '🏓', accent: '#FFD600', tag: 'model', textCz: 'K tomu přidejme mapu terminátoru dne a noci a porovnejme je v klidu!', textEn: 'Let’s lay the day/night terminator chart beside it and compare calmly!' },
    ],
    endLines: [
      { speakerCz: 'Teoložka', speakerEn: 'Theologian', portrait: '🌗', accent: '#7DFF9C', textCz: 'Víra a poctivé zkoumání se nemusí vzájemně urážet.', textEn: 'Faith and honest investigation do not have to insult each other.' },
    ],
    checkpointFactCz: 'Model: tvar hranice dne a noci se mění s ročním obdobím a polohou Slunce.',
    checkpointFactEn: 'Model: the shape of the day/night line shifts cleanly with season and sun position.',
  },
  {
    levelId: 'world_14',
    chapterCz: 'Kartografický archiv',
    chapterEn: 'Cartography Archive',
    collectible: { id: 'rel_gauss_book', icon: '📐', nameCz: 'Gaussova kniha', nameEn: 'Gauss book', factCz: 'Triangulační sítě měří sférický přebytek — součet úhlů velkého trojúhelníku přesahuje 180°.', factEn: 'Triangulation surveys measure spherical excess — large triangle angles exceed 180°.' },
    bossNameCz: 'Hydra projekcí',
    bossNameEn: 'Projection Hydra',
    startLines: [
      { speakerCz: 'Geodet', speakerEn: 'Geodesist', portrait: '📐', accent: '#00E5FF', tag: 'obs', textCz: 'Gauss měřil velké trojúhelníky a zjistil sférický přebytek úhlů.', textEn: 'Gauss surveyed huge triangles and measured spherical excess in their angles.' },
      { speakerCz: 'Dominik', speakerEn: 'Dominik', portrait: '🏓', accent: '#FFB35C', tag: 'model', textCz: 'Každá hlava Hydry projekcí je jiná mapa — žádná nezachová všechno najednou!', textEn: 'Each head of the Projection Hydra is a different map — none preserves everything!' },
    ],
    bossIntroLines: [
      { speakerCz: 'Hydra projekcí', speakerEn: 'Projection Hydra', portrait: '🗺️', accent: '#FF8A9B', tag: 'model', textCz: 'Mercator, Gleason, Mollweide! Každá mapa něco zkreslí!', textEn: 'Mercator, Gleason, Mollweide! Every single map distorts something!' },
    ],
    endLines: [
      { speakerCz: 'Geodet', speakerEn: 'Geodesist', portrait: '📐', accent: '#7DFF9C', textCz: 'Skvělé: vyber projekci podle účelu, ne podle předsudku.', textEn: 'Great: pick a projection for its purpose, not for bias.' },
    ],
    checkpointFactCz: 'Pozorování: součet vnitřních úhlů velmi velkého trojúhelníku na Zemi měřitelně přesahuje 180°.',
    checkpointFactEn: 'Observation: interior angles of very large Earth triangles measurably sum above 180°.',
  },
  {
    levelId: 'world_15',
    chapterCz: 'Za okrajem a pokora',
    chapterEn: 'Beyond Ice & Humility',
    collectible: { id: 'rel_blank_page', icon: '📄', nameCz: 'Prázdný list', nameEn: 'Blank page', factCz: 'Nejlepší věta každé debaty: „Jaký konkrétní důkaz by změnil můj názor?“', factEn: 'The best debate question: “What concrete evidence would change my mind?”' },
    startLines: [
      { speakerCz: 'Dominik', speakerEn: 'Dominik', portrait: '🏓', accent: '#E0BDFF', tag: 'story', textCz: 'Co je za známou mapou? Ne všechno dnes víme — a to je v pořádku.', textEn: 'What lies beyond the familiar map? We don’t know everything — and that’s okay.' },
      { speakerCz: 'Průvodkyně', speakerEn: 'Guide', portrait: '🧭', accent: '#FFE875', tag: 'obs', textCz: 'Zapiš si na prázdný list: jaký důkaz by tě opravdu přiměl změnit názor?', textEn: 'Write on this blank page: what evidence would genuinely change your mind?' },
    ],
    endLines: [
      { speakerCz: 'Průvodkyně', speakerEn: 'Guide', portrait: '🧭', accent: '#7DFF9C', textCz: 'Pokora před neznámem otevírá dveře k velkému finále v Kotli.', textEn: 'Humility before the unknown opens the door to the Kotel finale.' },
    ],
    checkpointFactCz: 'Metoda: dokážeš-li říct, co by tě vyvrátilo, hledáš pravdu — ne jen vítězství.',
    checkpointFactEn: 'Method: if you can state what would refute you, you seek truth — not just a win.',
  },
  {
    levelId: 'world_16',
    chapterCz: 'Křičící kotel & Sraz',
    chapterEn: 'Shouting Kotel & Meetup',
    collectible: { id: 'rel_peace_table', icon: '☕', nameCz: 'Kotelní hrnek', nameEn: 'Meetup mug', factCz: 'Plácačka patří do hry, naslouchání lidem.', factEn: 'The swatter is for the game, listening is for people.' },
    bossNameCz: 'Křičící kotel',
    bossNameEn: 'Shouting Kotel',
    startLines: [
      { speakerCz: 'Dominik', speakerEn: 'Dominik', portrait: '🏓', accent: '#FFD600', tag: 'story', textCz: 'Finální boss není člověk — je to Křičící kotel sám!', textEn: 'The final boss isn’t a person — it’s the Shouting Kotel itself!' },
      { speakerCz: 'Moderátor', speakerEn: 'Host', portrait: '🎙️', accent: '#FF8A9B', tag: 'story', textCz: 'Fáze: výběr třešinek, AI šum, posouvání branek a osobní útoky. Porazíš ho klidem!', textEn: 'Phases: cherry-picking, AI slop, moving goalposts, personal attacks. Beat it with calm!' },
    ],
    bossIntroLines: [
      { speakerCz: 'Křičící kotel', speakerEn: 'Shouting Kotel', portrait: '🔥', accent: '#FF5C75', tag: 'story', textCz: 'KŘIK! ÚTOKY! POSOUVÁNÍ BRANEK! Zkus poslouchat místo hádky!', textEn: 'SHOUTING! ATTACKS! MOVING GOALPOSTS! Try listening instead!' },
    ],
    endLines: [
      { speakerCz: 'Sloj glober', speakerEn: 'Sloj Glober', portrait: '🌍', accent: '#7DFF9C', tag: 'story', textCz: 'Sraz u jednoho stolu: globeri, plochozemci i čtenáři Bible, kváskový chléb a deskovky!', textEn: 'One table meetup: globers, flat earthers, Bible readers, sourdough, and game night!' },
      { speakerCz: 'Dominik', speakerEn: 'Dominik', portrait: '🏓', accent: '#FFD600', tag: 'story', textCz: 'Plácačka patří do hry. Naslouchání patří lidem.', textEn: 'The swatter is for the game. Listening is for people.' },
    ],
    checkpointFactCz: 'Závěr: dobrá otázka a laskavý oponent mají větší cenu než hlasitý křik.',
    checkpointFactEn: 'Takeaway: a good question and a kind opponent beat loud shouting every time.',
  },
];
