import { CollectibleKind } from "../../types/game";

export const collectibleMessagesCs: Record<CollectibleKind, string[]> = {
  [CollectibleKind.FLAT_COIN]: [
    'Mince je placatá stejně jako Země — holý fakt! Na kouli by se přece kutálela pryč.',
    'Žádné zakřivení! Drobné v kapse drží v klidu stejně jako oceány na pevné desce.',
    'Zlato z okraje světa necinká gravitací — padá poctivě dolů čistou hustotou!',
    'Kdyby byla Země koule, všechny mince by se ti dávno skutálely až na Antarktidu!',
  ],
  [CollectibleKind.CARPENTER_LEVEL]: [
    'Bublinka přesně uprostřed! Kdyby byla Země kulatá, piloti by pořád klesali!',
    'Noční můra všech Globerů: 0,00° zakřivení na souši, na moři i v letadle.',
    'Položíš vodováhu na stůl — rovná. Na oceán — taky rovný. Šach mat, globusi!',
    'Tajný nástroj stavitelů pod kopulí — žádné vzorce pro zakřivení nebyly třeba!',
  ],
  [CollectibleKind.NORTH_COMPASS]: [
    'Střelka míří do středu disku. Globeři hledají jižní pól — ale to je přece celá ledová stěna!',
    'Sever je uprostřed, jih je celý vnější okraj. Jednoduchý fakt, ze kterého se kulaťákům motá hlava!',
    'Kompas nepotřebuje kouli — magnetický střed leží přímo pod nehybnou Polárkou!',
    'Jdeš na východ a obejdeš střed disku. Jdeš na jih a narazíš do ledové bariéry!',
  ],
  [CollectibleKind.DOME_CRYSTAL]: [
    'Pravý krystal ze skleněné kopule (+1 HP)! Vzduch potřebuje víko, jinak by utekl do vakua.',
    'Úlomek nebeské klenby (+1 HP). Globeři si myslí, že atmosféra drží vedle vakua silou vůle — haha!',
    'Krystal firmamentu doplnil sílu (+1 HP). Vakuum bez skleněného stropu je čisté sci-fi!',
    'Čirý střep ze stropu světa (+1 HP). Proto prý rakety vždycky zatáčejí zpátky nad oceán!',
  ],
  [CollectibleKind.FOIL_HAT]: [
    'Odráží 100 % směšné kulaté propagandy a hollywoodských CGI fotek z oběžné dráhy!',
    'Chrání před báchorkou o rotaci 1600 km/h, při které se prý ani záclona nepohne!',
    'Vyžehlená vrstva čisté reality! Teď už na tebe žádný balonový satelit nevysílá reklamu.',
    'Stylová ochrana do studia — režiséři s kružítkem proti alobalu nemají šanci!',
  ],
  [CollectibleKind.PENGUIN_PASSPORT]: [
    'Průkaz strážce ledového okraje (+1 HP)! Globeři ani netuší, jaká tajemství tam střeží tučňáci!',
    'Důkaz ze samotné hranice disku (+1 HP). Voda drží v talíři, nikdy ne na mokrém tenisáku!',
    'VIP propustka za 60. rovnoběžku (+1 HP). Tučňáci mají přísný zákaz fotit prázdno za zdí!',
    'Razítko antarktické hlídky (+1 HP)! Tady končí turistické mapy a začíná pravá ledová hradba.',
  ],
  [CollectibleKind.FLAT_TEA]: [
    'Silný čaj vařený na ploché plotně! Dominik má na chvíli bleskovou rychlost!',
    'Rychlost světla po plochém disku? S tímhle čajem utečeš každému Globerovi!',
    'Hladina čaje v hrnku je rovná jako Atlantik — a ještě tě nakopne k super běhu!',
    'Bylinný elixír pravdy: žádná odstředivá síla, jen 100% svižné nohy!',
  ],
  [CollectibleKind.ANTIGLOBE_SPRAY]: [
    'Antiglobe aerosol vypuštěn! Všichni nepřátelé na obrazovce na chvíli zkamení!',
    'Antiglobe sprej spolehlivě zmrazil hlavy plné točících se planet!',
    'Pšššt! Konec CGI přeludů — Globeři ztuhli úžasem nad rovnou deskou!',
    'Ekologický odpuzovač gravitace: zastaví i toho nejpyšnějšího Globera v letu!',
  ],
  [CollectibleKind.TURBO_SWATTER]: [
    'Karbonová Turbo plácačka! Šviháš dvakrát rychleji a s prodlouženým dosahem pravdy!',
    'Konečně nářadí hodné velmistra! Mouchy s tenisáky nestihnou ani mrknout.',
    'Ultrazvuková síťka z firmamentu — rozpráší kulatý klam na velkou vzdálenost!',
    'Vylepšení rukojeti s nulovým zakřivením: kadence plácání letí do nebe!',
  ],
  [CollectibleKind.MAGNET_DISK]: [
    'Magnetický střed ze severu přitahuje všechny ploché mince a relikvie k Dominikovi!',
    'Žádná gravitace není třeba — stačí poctivý diskový magnetismus v kapse!',
    'Proč běhat po celém rohu? Magnetický disk sesbírá důkazy pravdy za tebe!',
    'Kulaťáci koukají s otevřenou pusou: relikvie létají přímo k plochozemci!',
  ],
  [CollectibleKind.SHIELD_UMBRELLA]: [
    'Osobní mini-kopule! Absorbuje příští zásah nepřítelem nebo bodcem bez ztráty života!',
    'Průhledný štít nebeského skla — odrazí i ten nejdotěrnější útok Globera.',
    'Pod vlastní klenbou jsi v bezpečí! Deštník kopule tě zachrání před jednou chybou.',
    'Tlaková ochrana před falešnými satelity i ostrými rampouchy!',
  ],
  [CollectibleKind.TRUTH_TROPHY]: [
    'Legendární Trofej Plochého Horizontu! +500 bodů za neotřesitelnou víru v desku!',
    'Nejvyšší vyznamenání badatele: ani po sto kilometrech neklesá obzor o milimetr!',
    'Poklad ukrytý za ledovou hradbou! +500 bodů rovnou do tabulky pravdy!',
    'Zlatý standard roviny — každá vodováha v okolí se nad ní radostí srovná!',
  ],
};

export const collectibleMessagesEn: Record<CollectibleKind, string[]> = {
  [CollectibleKind.FLAT_COIN]: [
    'The coin is flat just like Earth — bare fact! Only a Glober expects it to roll on a ball.',
    'Zero curvature! Pocket change stays put just like oceans on the firm disk.',
    "Gold from the disk rim doesn't chime to gravity — it drops straight by density!",
    'If Earth were a ball, these coins would have rolled out of your pocket to Antarctica!',
  ],
  [CollectibleKind.CARPENTER_LEVEL]: [
    'Bubble dead center! If Earth were a sphere, pilots would nose-dive every minute!',
    "Every Glober's worst nightmare: 0.00° curve on land, sea, and in flight.",
    'Put a level on a table — flat. Put it on an ocean — also flat. Checkmate, globe!',
    'Secret tool of dome builders — no curvature math was ever required!',
  ],
  [CollectibleKind.NORTH_COMPASS]: [
    "Needle points to the disk center. Globers hunt a south pole — it's just the ice wall!",
    'North is the center, south is the rim. Simple facts that keep baffling globe believers!',
    'A compass needs no sphere inside — the magnetic center sits right under Polaris!',
    "Walk around the north center and you're on the same disk. Walk out, hit the ice wall!",
  ],
  [CollectibleKind.DOME_CRYSTAL]: [
    'True crystal from the solid firmament (+1 HP)! Air needs a lid, not a spinning ball.',
    'Piece of the sky dome (+1 HP). Globers think air hugs a vacuum by willpower — haha!',
    'Firmament crystal restores energy (+1 HP). A vacuum without a lid is pure sci-fi!',
    "Clear shard of the sky roof (+1 HP). That's why rockets always curve into the ocean!",
  ],
  [CollectibleKind.FOIL_HAT]: [
    'Reflects 100% of silly round propaganda and Hollywood CGI photos!',
    'Shields against the 1,000 mph spin story where not even a feather moves!',
    'Ironed layer of pure reality! No fake satellite can ping your brain now.',
    'Stylish studio backstage gear — NASA has zero jammers for this!',
  ],
  [CollectibleKind.PENGUIN_PASSPORT]: [
    'Official ice-rim guard badge (+1 HP)! Globers think Antarctica ends in a point!',
    'Proof from the disk edge (+1 HP). Water stays in a plate, never on a wet tennis ball!',
    'VIP pass beyond the ice wall (+1 HP). Penguins are forbidden from snapping edge pics!',
    'Stamp from the 60th parallel (+1 HP)! Maps stop here and the real ice barrier begins.',
  ],
  [CollectibleKind.FLAT_TEA]: [
    'Strong tea brewed on a flat stove! Instant blazing movement boost for Dominik!',
    'Speed of light on the flat disk? Outrun any Glober effortlessly with this tea!',
    'Tea level in the cup is as flat as the Atlantic — and launches you forward!',
    'Herbal elixir of truth: zero centrifugal force, 100% nimble feet!',
  ],
  [CollectibleKind.ANTIGLOBE_SPRAY]: [
    'Anti-globe aerosol deployed! Every enemy on screen temporarily freezes!',
    'Anti-Globe Spray successfully halts the spinning brains of sphere believers!',
    'Pssshht! End of CGI illusions — Glober flies freeze in awe of the flat disk!',
    'Eco-friendly gravity repellent: stops even the proudest spinning globe!',
  ],
  [CollectibleKind.TURBO_SWATTER]: [
    'Carbon Turbo Swatter! Swing twice as fast with extended reach of truth!',
    "Finally a tool fit for a grandmaster! Glober flies can't even blink in time.",
    'Ultrasonic firmament mesh — shatters delusion from afar!',
    'Zero-curvature grip upgrade: swatting cadence skyrockets!',
  ],
  [CollectibleKind.MAGNET_DISK]: [
    'Northern magnetic center pulls all flat coins and relics straight to Dominik!',
    'No gravity needed — pure disk magnetism pulls evidence into your pocket!',
    'Why run to every corner? Magnetic Disk gathers the facts around you!',
    "Globers' jaws drop: relics glide straight through the air toward the truth!",
  ],
  [CollectibleKind.SHIELD_UMBRELLA]: [
    'Personal mini-firmament! Absorbs the next enemy or spike hit without losing HP!',
    'Clear sky-glass shield — blocks even the nastiest Glober lunge.',
    'Safe under the dome! Dome Shield saves you from one painful mistake.',
    'Pressure protection against fake satellites and sharp icicles!',
  ],
  [CollectibleKind.TRUTH_TROPHY]: [
    'Legendary Trophy of the Flat Horizon! +500 pts for unshakeable disk faith!',
    'Top explorer honor: even after a hundred miles, curvature drops by 0.00 meters!',
    'Treasure hidden past the ice wall! +500 pts straight to the truth leaderboard!',
    'Golden standard of flatness — every bubble nearby instantly centered!',
  ],
};
