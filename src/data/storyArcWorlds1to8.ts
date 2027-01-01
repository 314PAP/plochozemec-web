import { WorldStoryScript } from './storyTypes';

export const STORY_WORLDS_1_TO_8: WorldStoryScript[] = [
  {
    levelId: 'world_1',
    chapterCz: 'Setkání u louky',
    chapterEn: 'Meadow Meetup',
    collectible: { id: 'rel_plumb_line', icon: '🧵', nameCz: 'Olovnice', nameEn: 'Plumb line', factCz: 'Olovnice ukazuje místní svislici — výchozí bod každého poctivého měření.', factEn: 'A plumb line shows local vertical — the starting point of any honest survey.' },
    enemyLabelCz: 'Imp výběru',
    enemyLabelEn: 'Cherry-Pick Imp',
    startLines: [
      { speakerCz: 'Dominik', speakerEn: 'Dominik', portrait: '🏓', accent: '#00E5FF', tag: 'story', textCz: 'Ahoj! Slyšel jsem, že u horizontu se schází Sloj globerů.', textEn: 'Hi! I heard the Sloj globers meet by the horizon meadows.' },
      { speakerCz: 'Sloj glober', speakerEn: 'Sloj Glober', portrait: '🌍', accent: '#7DFF9C', tag: 'model', textCz: '„Sloj“ jako vrstva atmosféry! Jsme soupeři, ne nepřátelé — pojďmě měřit místo křiku.', textEn: '“Sloj” as in atmospheric layer! Friendly rivals, not enemies — let’s measure, not shout.' },
      { speakerCz: 'Dominik', speakerEn: 'Dominik', portrait: '🏓', accent: '#FFD600', tag: 'obs', textCz: 'Platí! Dávám pozor na Impa výběru — ukazuje jen hezký úhel. Plácnu ho, ať vylezou všechna data!', textEn: 'Deal! Watch out for the Cherry-Pick Imp — slapping reveals the full data!' },
    ],
    bossIntroLines: [
      { speakerCz: 'Dominik', speakerEn: 'Dominik', portrait: '🏓', accent: '#FFD600', textCz: 'Vstupujeme do měřicí arény. Čas ukázat celá data!', textEn: 'Entering the measuring arena. Time for the full picture!' },
    ],
    endLines: [
      { speakerCz: 'Sloj glober', speakerEn: 'Sloj Glober', portrait: '🌍', accent: '#7DFF9C', tag: 'obs', textCz: 'Skvělý běh! Olovnice je v brašně. Další sraz čeká u ledové stěny.', textEn: 'Great run! Plumb line packed. Next stop: the ice wall.' },
    ],
    checkpointFactCz: 'Pozorování: stejný horizont vypadá jinak z pláže a z kopce — výška oka mění výsledek.',
    checkpointFactEn: 'Observation: the same horizon looks different from shore vs a hill — eye height matters.',
  },
  {
    levelId: 'world_2',
    chapterCz: 'Rádio u ledové stěny',
    chapterEn: 'Ice Wall Radio',
    collectible: { id: 'rel_radio_log', icon: '📻', nameCz: 'Rádiový záznam', nameEn: 'Radio log', factCz: 'Krátkovlnné rádio i výzkumné stanice popisují Antarktidu lépe než pouhý dojem z mapy.', factEn: 'Radio logs and research stations tell more about Antarctica than one map glance.' },
    bossNameCz: 'Strážce ledové stěny',
    bossNameEn: 'Ice Wall Warden',
    startLines: [
      { speakerCz: 'Dominik', speakerEn: 'Dominik', portrait: '🏓', accent: '#00E5FF', tag: 'story', textCz: 'Vysílačka praská! Nad Antarktidou debatují o smlouvě, stanicích i limitech AE mapy.', textEn: 'Radio crackles! Folks debate the Antarctic treaty, stations, and AE-map limits.' },
      { speakerCz: 'Radistka', speakerEn: 'Radio Operator', portrait: '📻', accent: '#FFE875', tag: 'model', textCz: 'Azimutální mapa něco zachová a něco natáhne. Nezaměňuj projekci za celý terén.', textEn: 'An azimuthal map preserves some things and stretches others. Don’t confuse map and terrain.' },
    ],
    bossIntroLines: [
      { speakerCz: 'Strážce ledové stěny', speakerEn: 'Ice Wall Warden', portrait: '🧊', accent: '#5CEEFF', tag: 'model', textCz: 'Co dokáže mapová projekce dokázat — a co nikdy nemůže?', textEn: 'What can a map projection prove — and what can it never prove?' },
    ],
    endLines: [
      { speakerCz: 'Strážce ledové stěny', speakerEn: 'Ice Wall Warden', portrait: '🧊', accent: '#7DFF9C', textCz: 'Dobrá odpověď: porovnej skutečné vzdálenosti, ne jen obrázek.', textEn: 'Fair answer: compare real distances, not just one drawing.' },
    ],
    checkpointFactCz: 'Model: každá plochá mapa zakřivené plochy zkresluje vzdálenosti, úhly nebo plochy.',
    checkpointFactEn: 'Model: every flat map of a curved surface distorts distance, angle, or area.',
  },
  {
    levelId: 'world_3',
    chapterCz: 'Teodolit nad jezerem',
    chapterEn: 'Lake Theodolite',
    collectible: { id: 'rel_theodolite', icon: '🔭', nameCz: 'Teodolit', nameEn: 'Theodolite', factCz: 'Teodolit měří úhly opakovaně — jedna fotka bez výšky kamery nestačí.', factEn: 'A theodolite repeats angle readings — one photo without camera height is never enough.' },
    enemyLabelCz: 'Fata morgána',
    enemyLabelEn: 'Mirage',
    startLines: [
      { speakerCz: 'Měřič', speakerEn: 'Surveyor', portrait: '🔭', accent: '#00E5FF', tag: 'obs', textCz: 'Než pustíš laser nad jezerem, napiš předpověď dopředu a zapiš výšku cíle!', textEn: 'Before firing the lake laser, write your prediction first and log target height!' },
      { speakerCz: 'Dominik', speakerEn: 'Dominik', portrait: '🏓', accent: '#FFD600', tag: 'obs', textCz: 'A hlavně pozor na Fatu morgánu — zrcadlí hladinu i vzduch!', textEn: 'And watch out for Mirages bending the view over water!' },
    ],
    endLines: [
      { speakerCz: 'Měřič', speakerEn: 'Surveyor', portrait: '🔭', accent: '#7DFF9C', tag: 'obs', textCz: 'Skvělé: opakované měření druhý den ukáže víc než jeden snímek.', textEn: 'Nice! Repeating the survey on another day beats a single snapshot.' },
    ],
    checkpointFactCz: 'Pozorování: teplejší a chladnější vrstvy vzduchu ohýbají světlo nad hladinou.',
    checkpointFactEn: 'Observation: warm and cool air layers bend light right above the water.',
  },
  {
    levelId: 'world_4',
    chapterCz: 'Foucaultova laboratoř',
    chapterEn: 'Foucault Lab',
    collectible: { id: 'rel_pendulum_log', icon: '🕰️', nameCz: 'Záznam kyvadla', nameEn: 'Pendulum log', factCz: 'Různé směry točení na severu a jihu lze porovnat v modelu rotace Země i éterového víru.', factEn: 'Opposite swing drift north and south can be compared under rotation vs æther vortex models.' },
    startLines: [
      { speakerCz: 'Laborantka', speakerEn: 'Lab Host', portrait: '🕰️', accent: '#E0BDFF', tag: 'model', textCz: 'Kyvadlo se stáčí. Jedni to vysvětlují rotací Země, jiní vírem éteru.', textEn: 'The pendulum precesses. Some explain it by Earth’s spin, others by an æther vortex.' },
      { speakerCz: 'Dominik', speakerEn: 'Dominik', portrait: '🏓', accent: '#00E5FF', tag: 'model', textCz: 'Porovnejme, co oba modely předpoví na rovníku i u pólů!', textEn: 'Let’s compare what both explanations predict at the equator and poles!' },
    ],
    endLines: [
      { speakerCz: 'Laborantka', speakerEn: 'Lab Host', portrait: '🕰️', accent: '#7DFF9C', textCz: 'Rozdíl dělá přesná předpověď rychlosti stáčení podle zeměpisné šířky.', textEn: 'The key test is the exact drift rate predicted for each latitude.' },
    ],
    checkpointFactCz: 'Model: Foucaultovo kyvadlo mění směr úměrně zeměpisné šířce.',
    checkpointFactEn: 'Model: a Foucault pendulum’s precession rate depends on latitude.',
  },
  {
    levelId: 'world_5',
    chapterCz: 'Ateliér a AI šum',
    chapterEn: 'Moon Studio & AI Slop',
    collectible: { id: 'rel_correction_note', icon: '📝', nameCz: 'Opravná poznámka', nameEn: 'Correction note', factCz: 'Veřejná oprava vlastního omylu (třeba ohledně hvězdy) je znakem poctivosti, ne prohry.', factEn: 'Publicly retracting your own mistake (like a star claim) is honesty, not defeat.' },
    startLines: [
      { speakerCz: 'Archivářka', speakerEn: 'Archivist', portrait: '🎬', accent: '#FFB35C', tag: 'obs', textCz: 'Tady útočí AI šum a rozmazané klipy bez metadat! Vždycky ověř zdroj.', textEn: 'AI slop and cropped clips without metadata lurk here! Always check sources.' },
      { speakerCz: 'Dominik', speakerEn: 'Dominik', portrait: '🏓', accent: '#FFD600', tag: 'story', textCz: 'A když se spletu? Vytáhnu opravnou poznámku a přiznám chybu!', textEn: 'And when I mess up? I post a correction note and own it!' },
    ],
    endLines: [
      { speakerCz: 'Archivářka', speakerEn: 'Archivist', portrait: '🎬', accent: '#7DFF9C', textCz: 'Přiznat omyl před ostatními chce víc odvahy než vyhrát hádku.', textEn: 'Admitting an error takes more courage than winning a loud argument.' },
    ],
    checkpointFactCz: 'Metoda: zkontroluj původ souboru, čas, místo a jestli existuje oprava tvrzení.',
    checkpointFactEn: 'Method: check the original file, time, place, and whether a retraction exists.',
  },
  {
    levelId: 'world_6',
    chapterCz: 'Letové trasy a kompas',
    chapterEn: 'Routes & Compass',
    collectible: { id: 'rel_route_log', icon: '🧭', nameCz: 'Námořní mapa', nameEn: 'Route log', factCz: 'Jižní lety a časy plaveb dávají tvrdý test pro každou mapu světa.', factEn: 'Southern flights and sailing times give every world map a real-world test.' },
    startLines: [
      { speakerCz: 'Navigátor', speakerEn: 'Navigator', portrait: '🧭', accent: '#00E5FF', tag: 'obs', textCz: 'Na mapě může vypadat Sydney–Santiago obrovsky daleko, ale let trvá jen asi 14 hodin.', textEn: 'Sydney–Santiago looks huge on some flat charts, yet the flight takes about 14 hours.' },
      { speakerCz: 'Dominik', speakerEn: 'Dominik', portrait: '🏓', accent: '#FFD600', tag: 'model', textCz: 'Takže mapa je pomůcka — rozhoduje skutečná trasa!', textEn: 'So a map is a tool — real territory decides!' },
    ],
    endLines: [
      { speakerCz: 'Navigátor', speakerEn: 'Navigator', portrait: '🧭', accent: '#7DFF9C', textCz: 'Dobrý kapitán si vždy kontroluje trasu proti skutečným hodinám a palivu.', textEn: 'A good captain checks every chart against real hours and fuel.' },
    ],
    checkpointFactCz: 'Pozorování: porovnej skutečné letové časy na jižní polokouli se vzdálenostmi na mapě.',
    checkpointFactEn: 'Observation: compare southern-hemisphere flight durations with map distances.',
  },
  {
    levelId: 'world_7',
    chapterCz: 'Sraz u tučňáků',
    chapterEn: 'Penguin Base Meetup',
    collectible: { id: 'rel_sourdough', icon: '🍞', nameCz: 'Kváskový chléb', nameEn: 'Sourdough bread', factCz: 'Teplý chleba u jednoho stolu drží přátelství pohromadě, i když se neshodneme.', factEn: 'Warm sourdough at one table keeps friendships strong even when views differ.' },
    startLines: [
      { speakerCz: 'Hostitelka', speakerEn: 'Base Host', portrait: '🐧', accent: '#FFE875', tag: 'story', textCz: 'Vítej na základně! Kváskový chléb právě vytažen z pece — nejdřív se posilni.', textEn: 'Welcome to base! Sourdough just came out of the oven — warm up first.' },
      { speakerCz: 'Dominik', speakerEn: 'Dominik', portrait: '🏓', accent: '#7DFF9C', tag: 'story', textCz: 'I když se s kamarády neshodneme na tvaru Země, přátelství má přednost.', textEn: 'Even when friends disagree on Earth’s shape, kindness comes first.' },
    ],
    endLines: [
      { speakerCz: 'Hostitelka', speakerEn: 'Base Host', portrait: '🐧', accent: '#7DFF9C', textCz: 'Skvělý sraz! Vezmi krajíc na cestu k věži perspektivy.', textEn: 'Lovely meetup! Pack a loaf for the road to the perspective tower.' },
    ],
    checkpointFactCz: 'Komunita: lidé, kteří si váží jeden druhého, si snáz kladou upřímné otázky.',
    checkpointFactEn: 'Community: people who value each other ask much more honest questions.',
  },
  {
    levelId: 'world_8',
    chapterCz: 'Věž perspektivy a refrakce',
    chapterEn: 'Perspective & Refraction',
    collectible: { id: 'rel_thermometers', icon: '🌡️', nameCz: 'Pár teploměrů', nameEn: 'Thermometer pair', factCz: 'Dva teploměry v různých výškách odhalí teplotní inverzi, která zvedá horizont.', factEn: 'Two thermometers at different heights reveal inversions that bend the horizon upward.' },
    bossNameCz: 'Džin refrakce',
    bossNameEn: 'Refraction Djinn',
    startLines: [
      { speakerCz: 'Optik', speakerEn: 'Optics Guide', portrait: '🌡️', accent: '#E0BDFF', tag: 'obs', textCz: 'Úhlová velikost, inverze a looming dokážou zvednout vzdálený maják nad obzor.', textEn: 'Angular size, inversions, and looming can lift a distant lighthouse into view.' },
      { speakerCz: 'Dominik', speakerEn: 'Dominik', portrait: '🏓', accent: '#FFD600', tag: 'obs', textCz: 'Změřme vrstvy vzduchu párem teploměrů, než obviníme perspektivu!', textEn: 'Let’s measure air layers with two thermometers before blaming perspective!' },
    ],
    bossIntroLines: [
      { speakerCz: 'Džin refrakce', speakerEn: 'Refraction Djinn', portrait: '🌫️', accent: '#E0BDFF', tag: 'obs', textCz: 'Ohýbám zorné paprsky! Vidíš skutečnost, nebo jen teplý vzduch?', textEn: 'I bend every sight line! Do you see reality, or just warm air?' },
    ],
    endLines: [
      { speakerCz: 'Džin refrakce', speakerEn: 'Refraction Djinn', portrait: '🌫️', accent: '#7DFF9C', textCz: 'Chytře změřeno! Teplota vzduchu je půlka záhady.', textEn: 'Smartly measured! Air temperature explains half the mystery.' },
    ],
    checkpointFactCz: 'Pozorování: teplotní inverze nad vodou vytváří Fata morgánu i „vytažený“ obzor.',
    checkpointFactEn: 'Observation: a temperature inversion over water causes looming and Fata Morgana.',
  },
];
