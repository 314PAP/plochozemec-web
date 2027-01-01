import { WorldStoryScript } from './storyTypes';

export const STORY_BONUS_BOSSES: WorldStoryScript[] = [
  {
    levelId: 'bonus_1',
    chapterCz: 'Bonus I: Satelitní debata',
    chapterEn: 'Bonus I: Satellite Debate',
    collectible: { id: 'rel_b1_log', icon: '🛰️', nameCz: 'Záznam orbity', nameEn: 'Orbit log', factCz: 'Satelitní předpovědi průletů lze nezávisle ověřit dalekohledem i rádiem.', factEn: 'Predicted satellite passes can be checked independently by telescope and radio.' },
    bossNameCz: 'Kapitán NASA',
    bossNameEn: 'Captain NASA',
    startLines: [
      { speakerCz: 'Dominik', speakerEn: 'Dominik', portrait: '🏓', accent: '#00E5FF', textCz: 'Bonusová aréna! Pojďme vyzkoušet odrážení orbů a ověřování záběrů.', textEn: 'Bonus arena! Let’s test orb reflections and verify footage carefully.' },
    ],
    bossIntroLines: [
      { speakerCz: 'Kapitán NASA', speakerEn: 'Captain NASA', portrait: '🚀', accent: '#FFE875', textCz: 'Dokážeš rozlišit reálný záznam od renderu? Ukaž plácačku!', textEn: 'Can you separate real footage from a render? Show that swatter!' },
    ],
    endLines: [
      { speakerCz: 'Kapitán NASA', speakerEn: 'Captain NASA', portrait: '🚀', accent: '#7DFF9C', textCz: 'Výborně! Data i obrázek si vždy zaslouží kontrolu zdroje.', textEn: 'Well played! Data and images always deserve a source check.' },
    ],
    checkpointFactCz: 'Tip: sleduj zdroj, čas a nezávislá měření místo pouhých viral klipů.',
    checkpointFactEn: 'Tip: check source, time, and independent readings instead of viral clips.',
  },
  {
    levelId: 'bonus_2',
    chapterCz: 'Bonus II: Měsíční studio',
    chapterEn: 'Bonus II: Moon Studio',
    collectible: { id: 'rel_b2_meta', icon: '🎞️', nameCz: 'Metadata klipu', nameEn: 'Clip metadata', factCz: 'Stíny, expozice a optika objektivu vysvětlují mnoho zdánlivých záhad na fotkách.', factEn: 'Shadows, exposure, and lens optics explain many apparent photo mysteries.' },
    bossNameCz: 'Režisér Kubrick',
    bossNameEn: 'Director Kubrick',
    startLines: [
      { speakerCz: 'Režisér Kubrick', speakerEn: 'Director Kubrick', portrait: '🎬', accent: '#FFB35C', textCz: 'Klapa! Kdo odhalí skutečné osvětlení od ateliérového triku?', textEn: 'Action! Who can tell real lighting from a stage trick?' },
    ],
    endLines: [
      { speakerCz: 'Dominik', speakerEn: 'Dominik', portrait: '🏓', accent: '#7DFF9C', textCz: 'Opravit omyl po kontrole metadat je výhra pro každého.', textEn: 'Correcting a claim after checking metadata helps everyone.' },
    ],
    checkpointFactCz: 'Tip: u podezřelého videa vždy hledej původní nekomprimovaný zdroj.',
    checkpointFactEn: 'Tip: for suspicious clips, always hunt down the original uncropped source.',
  },
  {
    levelId: 'bonus_3',
    chapterCz: 'Bonus III: Velký tučňák',
    chapterEn: 'Bonus III: Big Penguin',
    collectible: { id: 'rel_b3_compass', icon: '🐧', nameCz: 'Polární pas', nameEn: 'Polar pass', factCz: 'Antarktida má přes 70 výzkumných stanic různých států s otevřenými daty.', factEn: 'Antarctica hosts over 70 research stations from many nations sharing open data.' },
    bossNameCz: 'Velký tučňák',
    bossNameEn: 'Big Penguin',
    startLines: [
      { speakerCz: 'Velký tučňák', speakerEn: 'Big Penguin', portrait: '🐧', accent: '#5CEEFF', textCz: 'Chystáme hostinu u ledu — poctivý souboj a pak chleba s čajem!', textEn: 'Feast on the ice! A fair match, then warm bread and tea!' },
    ],
    endLines: [
      { speakerCz: 'Velký tučňák', speakerEn: 'Big Penguin', portrait: '🐧', accent: '#7DFF9C', textCz: 'Respekt! Kamarádství drží líp než kterákoliv ledová stěna.', textEn: 'Respect! Friendship holds tighter than any ice wall.' },
    ],
    checkpointFactCz: 'Pozorování: polární den a noc v létě na jihu jsou důležitým testem map.',
    checkpointFactEn: 'Observation: 24-hour summer sun in Antarctica strongly tests world maps.',
  },
  {
    levelId: 'bonus_4',
    chapterCz: 'Bonus IV: Kyvadlo a vír',
    chapterEn: 'Bonus IV: Pendulum & Vortex',
    collectible: { id: 'rel_b4_vortex', icon: '🌀', nameCz: 'Diagram víru', nameEn: 'Vortex chart', factCz: 'Kvalitní porovnání dvou teorií vždy začíná u měřitelných rozdílů.', factEn: 'A fair comparison of two theories starts with where their predictions differ.' },
    startLines: [
      { speakerCz: 'Dominik', speakerEn: 'Dominik', portrait: '🏓', accent: '#E0BDFF', textCz: 'Kde se oba modely pohybu liší nejvíc? Přesně tam měřme!', textEn: 'Where do the two motion models differ most? Measure right there!' },
    ],
    endLines: [
      { speakerCz: 'Dominik', speakerEn: 'Dominik', portrait: '🏓', accent: '#7DFF9C', textCz: 'Dobrá otázka ušetří spoustu zbytečného křiku.', textEn: 'A sharp question saves a lot of needless shouting.' },
    ],
    checkpointFactCz: 'Metoda: porovnávej čísla, která oba modely předpoví před experimentem.',
    checkpointFactEn: 'Method: compare numbers predicted by both models before testing.',
  },
  {
    levelId: 'bonus_5',
    chapterCz: 'Bonus V: Kartografický uzel',
    chapterEn: 'Bonus V: Map Knot',
    collectible: { id: 'rel_b5_grid', icon: '🗺️', nameCz: 'Mřížka poledníků', nameEn: 'Meridian grid', factCz: 'Všechny rovinné projekce něco zkreslují — žádné „dokonalé“ ploché mapy neexistují.', factEn: 'All flat projections distort something — no single “perfect” flat map exists.' },
    startLines: [
      { speakerCz: 'Kartograf', speakerEn: 'Cartographer', portrait: '🗺️', accent: '#FFB35C', textCz: 'Znáš sílu i slabiny každé mapy? Pojďme to vyzkoušet!', textEn: 'Know every map’s strength and weakness? Let’s test it!' },
    ],
    endLines: [
      { speakerCz: 'Kartograf', speakerEn: 'Cartographer', portrait: '🗺️', accent: '#7DFF9C', textCz: 'Skvělý přehled! Mapa je mapa, skutečný svět je větší.', textEn: 'Nice! A map is a map; the real world always has more detail.' },
    ],
    checkpointFactCz: 'Model: vždy se ptej, co konkrétní mapa zachovává a co natahuje.',
    checkpointFactEn: 'Model: always ask what a map preserves and what it stretches.',
  },
  {
    levelId: 'bonus_6',
    chapterCz: 'Bonus VI: Závěrečný sraz',
    chapterEn: 'Bonus VI: Final Meetup',
    collectible: { id: 'rel_b6_trophy', icon: '🏆', nameCz: 'Pohár naslouchání', nameEn: 'Cup of Listening', factCz: 'Největší vítězství je odejít ze sporu jako přátelé.', factEn: 'The greatest win is leaving a tough debate still as friends.' },
    startLines: [
      { speakerCz: 'Dominik', speakerEn: 'Dominik', portrait: '🏓', accent: '#FFD600', textCz: 'Poslední výzva! Klidná hlava, jasná otázka a dobrá nálada.', textEn: 'Final challenge! Calm mind, clear question, and good spirits.' },
    ],
    endLines: [
      { speakerCz: 'Komunita', speakerEn: 'Community', portrait: '🤝', accent: '#7DFF9C', textCz: 'Plácačka do hry, naslouchání lidem. Děkujeme, že jsi dorazil na sraz!', textEn: 'Swatter for the game, listening for people. Thanks for joining the meetup!' },
    ],
    checkpointFactCz: 'Závěr: dobrá debata učí obě strany — nejen tu, která měla první slovo.',
    checkpointFactEn: 'Takeaway: a good debate teaches both sides — not just the loudest speaker.',
  },
];
