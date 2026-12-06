/**
 * INCIDENTIA NOVA — content for the landing page and the four sub-pages.
 * Every visible text is a { no, en } pair so the NO / EN toggle works everywhere.
 * Images can be data URIs (placeholders) or paths into /public, e.g. '/archive/blog-01.jpg'.
 */

import { placeholderImage, placeholderPortrait, placeholderLoop } from './placeholders.js';

/** Put your landing graphic at /public/landing/i-heart-oslo-nova.png */
import { landingFromFolder, landingVideoFromFolder } from './loadContent.js';

// The first image in content/landing/ is used (a placeholder is shown if the folder is empty)
export const LANDING_IMAGE = landingFromFolder || '';
// A video in content/landing/ is played instead of the image, then fades into the spiral
export const LANDING_VIDEO = landingVideoFromFolder || '';

/* ───────────────────────────── Information ───────────────────────────── */
export const information = {
  kicker: { no: '01 — Informasjon', en: '01 — Information' },
  title: { no: 'INCIDENTIA NOVA', en: 'INCIDENTIA NOVA' },
  subtitle: {
    no: 'En levende indeks og en tegneplate: en kosmografi over vanlige ting.',
    en: 'A living index and a drawing board: a cosmography of ordinary things.',
  },
  // «Om INCIDENTIA NOVA»: plain { no, en } pairs are paragraphs; { kind } marks a heading, the quote, the pictures or the footnote
  about: [
    { kind: 'heading', no: 'Om INCIDENTIA NOVA', en: 'About INCIDENTIA NOVA' },
    {
      no: 'Velkommen til dette virtuelle landskapet, «overfladisk» på skjerm. En total eksponering av mitt indre og ytre liv.',
      en: 'Welcome to this virtual landscape, «superficial» on screen. A total exposure of my inner and outer life.',
    },
    {
      no: 'Graphic events, decay decor, bleak joys, vibrant matter etc. etc. The living and dead material that shape and actively contribute to the formation of the visual landscape.',
      en: 'Graphic events, decay decor, bleak joys, vibrant matter etc. etc. The living and dead material that shape and actively contribute to the formation of the visual landscape.',
    },
    {
      no: 'Jeg ble døpt Nova, som betyr ny på latin. En nominativ determinisme som har satt meg i retning av stjernehimmelen. Til dåpsgave fikk jeg en krystallkule, som foreldrene mine mente ville være godt for et barn: å se verden opp-ned. Å bli oppkalt Nova og få en krystallkule i dåpsgave har gjort mye med meg.',
      en: 'I was christened Nova, which means new in Latin. A nominative determinism that has set me on course for the starry sky. As a christening gift I was given a crystal ball, which my parents thought would be good for a child: to see the world upside down. Being named Nova and given a crystal ball at my christening has done a lot to me.',
    },
    {
      no: 'Incidentia er etymologisk en hendelse, at noe faller ned i hendene dine. Det er også begrepet for lys som treffer et materiale og endres på veien gjennom det, slik som i Snells lov. Mønstrene og hendelsene begynte jeg å legge merke til på alvor i Nederland, etter en søken etter naturen.',
      en: 'Incidentia is, etymologically, an event: something falling into your hands. It is also the term for light that strikes a material and is changed on its way through it, as in Snell’s law. I began to notice the patterns and the events in earnest in the Netherlands, in a search for nature.',
    },
    {
      no: 'Alle nye incidenter er av interesse i denne søken mot meningen med livet, og i betraktningen av illustrasjon og grafisk design i en bredere forstand. Mønstre og sammentreff møtes i virkeligheten og i drømmeverdenen. Et savn etter fortiden og en glede for nåtiden fører meg inn i nystalgiens verden, mot synkroniteter, byen og stjernene. Alt dette skjer i et multitemporalt teater, synlig i en parallakse med alle ting.',
      en: 'Every new incident is of interest in this search for the meaning of life, and in thinking about illustration and graphic design in a wider sense. Patterns and coincidences meet in reality and in the dream world. A longing for the past and a joy in the present lead me into the world of newstalgia, towards synchronicities, the city and the stars. All of this takes place in a multitemporal theatre, visible in a parallax with all things.',
    },
    {
      no: 'Kvantefysikkens kvaliteter spiller inn. I det vi ser noe, har vi endret det og satt igjen usynlige spor.',
      en: 'The qualities of quantum physics come into play. The moment we see something, we have changed it and left invisible traces.',
    },
    {
      no: 'Jeg ser på meg selv som en visuell detektiv, en kronoflaneuse som går gjennom byen og samler bevis: sprekker i asfalten, rust, klistremerker på trafikkskilt, vannskader.',
      en: 'I see myself as a visual detective, a chrono-flâneuse walking through the city gathering evidence: cracks in the asphalt, rust, stickers on traffic signs, water damage.',
    },
    {
      no: 'Hvis design er en slags teater, så tilhører det meste av det vi kaller design den lille dramaturgien. Her følger jeg Marianne Van Kerkhovens teori om liten og stor dramaturgi, slik den tas opp i essayet «The rock, the butterfly, the moon and the cloud: Notes on dramaturgy in an ecological age» i Compromised by Magic (2019). Den lille dramaturgien er det teatralske i menneskelig skala som vi er vant til: scenen og det som skjer på den.',
      en: 'If design is a kind of theatre, then most of what we call design belongs to the small dramaturgy. Here I follow Marianne Van Kerkhoven’s theory of small and large dramaturgy, as taken up in the essay «The rock, the butterfly, the moon and the cloud: Notes on dramaturgy in an ecological age» in Compromised by Magic (2019). The small dramaturgy is the theatrical on a human scale that we are used to: the stage and what happens on it.',
    },
    {
      kind: 'quote',
      no: '«Utenfor den, i stadig videre baner, finner vi den store dramaturgien: ‘Rundt forestillingen ligger teateret, og rundt teateret ligger byen, og rundt byen, så langt vi kan se, ligger hele verden og til og med himmelen og alle dens stjerner.’ … Van Kerkhovens forslag ville innebære et eksepsjonelt skifte i skala. Denne umulig ‘utvidede’ dramaturgien ville kreve en radikal omforming av selve teateret, og av hele det begrepsapparatet vi bruker for å konstruere og oppfatte handlinger, menneskelige eller ikke. Hvis vi virkelig skulle ta med himmel og stjerner som dramaturgiske elementer (ikke bare som ‘rekvisitter’ eller malte bakgrunner), måtte vi begynne å skrive manifester for et teater basert på kosmiske sammenhenger. Det ville være et teater med subatomær materie og ikke-materie, og med entiteter, skalaer og temporaliteter som unnslipper menneskelig forståelse helt. Kort sagt måtte vi erklære den humanistiske tradisjonen som fortsatt ligger til grunn for vestlig teater og dets altfor menneskelige dramaturgier, for håpløst foreldet.»*',
      en: '«Outside it, in ever wider orbits, we find the large dramaturgy: ‘Around the performance lies the theatre, and around the theatre lies the city, and around the city, as far as we can see, lies the whole world and even the sky and all its stars.’ … Van Kerkhoven’s proposal would entail an exceptional shift in scale. This impossibly ‘expanded’ dramaturgy would demand a radical reshaping of the theatre itself, and of the whole conceptual apparatus we use to construct and perceive actions, human or not. If we were truly to include the sky and the stars as dramaturgical elements (not merely as ‘props’ or painted backdrops), we would have to start writing manifestos for a theatre based on cosmic connections. It would be a theatre of subatomic matter and non-matter, and of entities, scales and temporalities that escape human understanding altogether. In short, we would have to declare the humanist tradition that still underlies Western theatre and its all-too-human dramaturgies hopelessly obsolete.»*',
    },
    {
      no: 'Det er her ute jeg jobber. På nettsiden har jeg tegnet meg selv som Nancy Drew, et slags alter ego. I Nancy Drew-filmen fra 2007 finner vi henne fanget i en haug av bokstaver og oppe i sceneriggen i kulissene av teateret (designet).',
      en: 'This is where I work, out here. On the website I have drawn myself as Nancy Drew, a kind of alter ego. In the 2007 Nancy Drew film we find her trapped in a pile of letters and up in the stage rigging in the wings of the theatre (the design).',
    },
    { kind: 'pictures' },
    {
      no: 'Dette er kroppslig (embodied) grafisk forskning, en etterforskning av virkeligheten, drømmeverdenen, nystalgien og fortidens spor. Synkroniteter, tilfeldigheter, byen, stjernene og plantene spiller alle en rolle i dette teateret. Syklusene, og en realisering av liv og død.',
      en: 'This is embodied graphic research, an investigation of reality, the dream world, newstalgia and the traces of the past. Synchronicities, coincidences, the city, the stars and the plants all play a part in this theatre. The cycles, and a realisation of life and death.',
    },
    {
      no: 'Det er duket for en reise gjennom den kulturelle matematikkens visuelle økologi. Velkommen til dette digitale landskapet. Rull, sveip eller bruk piltastene for å finne ting og tang.',
      en: 'The stage is set for a journey through the visual ecology of cultural mathematics. Welcome to this digital landscape. Scroll, swipe or use the arrow keys to find odds and ends.',
    },
    { kind: 'note', no: '* Min oversettelse.', en: '* My translation (here put back into English from my Norwegian).' },
  ],
  howTo: {
    title: { no: 'Slik navigerer du', en: 'How to navigate' },
    items: [
      { no: 'Rull med musehjulet (eller sveip på mobil) for å reise gjennom spiralen, kapittel for kapittel.', en: 'Scroll the mouse wheel (or swipe on a phone) to travel through the spiral, chapter by chapter.' },
      { no: 'Piltastene → og ← går til neste og forrige element.', en: 'The arrow keys → and ← go to the next and previous element.' },
      { no: 'Hold musen over et element for å se det større.', en: 'Hover over an element to see it larger.' },
      { no: 'Klikk på et element for å åpne det i sidepanelet, med beskrivelse, kilde og sted.', en: 'Click an element to open it in the side panel, with its description, source and place.' },
      { no: 'Gi elementer en stjerne – de samles i din egen spiral under «Stjerner». Der kan du dra dem i ny rekkefølge, gjøre dem større eller mindre med + og −, og lagre spiralen som bilde.', en: 'Give elements a star – they gather in a spiral of your own under «Stars». There you can drag them into a new order, make them bigger or smaller with + and −, and save the spiral as an image.' },
      { no: 'Knappen øverst til venstre viser eller skjuler fortellingen.', en: 'The button at the top left shows or hides the story.' },
      { no: 'Bytt mellom norsk og engelsk med NO / EN-knappen.', en: 'Switch between Norwegian and English with the NO / EN button.' },
    ],
  },
  contact: {
    title: { no: 'Kontakt', en: 'Contact' },
    lines: [
      { label: { no: 'Instagram', en: 'Instagram' }, value: '@nova.lie.11' },
      { label: { no: 'Are.na', en: 'Are.na' }, value: 'nova-lie', href: 'https://www.are.na/nova-lie' },
      { label: { no: 'Sted', en: 'Location' }, value: 'Oslo, Norge' },
    ],
  },
  colophon: {
    title: { no: 'Kolofon', en: 'Colophon' },
    text: {
      no: 'Incidentia Nova\nProsjekt av Nova Lie\nMaster i Grafisk design og illustrasjon\nKunsthøgskolen i Oslo\nMaterialisert i forbindelse med COPY—Studio 3\nProfessor Stefan Ellmer\n2026',
      en: 'Incidentia Nova\nA project by Nova Lie\nMA in Graphic Design and Illustration\nOslo National Academy of the Arts\nMaterialised in connection with COPY—Studio 3\nProfessor Stefan Ellmer\n2026',
    },
  },
};

/* ───────────────────────── The Newstalgic Dictionary ───────────────────────── */
export const dictionary = {
  kicker: { no: '02 — Ordbok', en: '02 — Dictionary' },
  title: {
    no: 'Den Nystalgiske Ordboken over Hverdagslige Romtid-Ord',
    en: 'The Newstalgic Dictionary of Everyday Space-Time Words',
  },
  subtitle: {
    no: 'Glossar for Fremtidig Materiell Gjenstridighet & Avantgardistisk Estetikk',
    en: 'Glossary for Future Material Recalcitrance & Vanguard Aesthetics',
  },
  entries: [
    {
      word: { no: 'Nystalgi', en: 'Newstalgia' },
      pos: { no: 'substantiv', en: 'noun' },
      pron: 'nju·ˈstæl·dʒə',
      definition: {
        no: 'Lengsel etter nåtiden mens den fortsatt skjer; hjemlengsel etter et øyeblikk du står midt i.',
        en: 'A longing for the present while it is still happening; homesickness for a moment you are standing inside.',
      },
      example: {
        no: 'Hun kjente en plutselig nystalgi midt i middagsselskapet.',
        en: 'She felt a sudden newstalgia halfway through the dinner party.',
      },
    },
    {
      word: { no: 'Strålende skygge', en: 'Radiant Shadow' },
      pos: { no: 'substantiv', en: 'noun' },
      pron: 'ˈreɪ·di·ənt ˈʃæ·doʊ',
      definition: {
        no: 'Ettersynet en gjenstand etterlater i et rom når den er fjernet. Sterkest på kjøkken og i trappeoppganger.',
        en: 'The afterimage an object leaves in a room once it has been removed. Strongest in kitchens and stairwells.',
      },
    },
    {
      word: { no: 'Materiell gjenstridighet', en: 'Material Recalcitrance' },
      pos: { no: 'substantiv', en: 'noun' },
      pron: 'məˈtɪə·ri·əl rɪˈkæl·sɪ·trəns',
      definition: {
        no: 'Tingenes stille vegring mot å oppføre seg slik planene tilsa: skuffen som kiler seg, fotografiet som ikke vil falme.',
        en: 'The quiet refusal of things to behave as plans intended: the drawer that sticks, the photograph that will not fade.',
      },
    },
    {
      word: { no: 'Kronoflanør', en: 'Chronoflâneur' },
      pos: { no: 'substantiv', en: 'noun' },
      pron: 'ˌkroʊ·noʊ·flɑˈnɜːr',
      definition: {
        no: 'En som spaserer gjennom en kjent by i flere tiår på en gang.',
        en: 'One who strolls through a familiar city in several decades at once.',
      },
    },
    {
      word: { no: 'Kjøkkentid', en: 'Kitchen-Time' },
      pos: { no: 'substantiv', en: 'noun' },
      pron: 'ˈkɪ·tʃən·taɪm',
      definition: {
        no: 'Den langsomme, tykke varigheten i besteforeldrenes kjøkken, målt i påfyll av kaffe i stedet for minutter.',
        en: "The slow, thick duration inside a grandparent's kitchen, measured in coffee refills rather than minutes.",
      },
    },
    {
      word: { no: 'Hverdagsbane', en: 'Ordinary Orbit' },
      pos: { no: 'substantiv', en: 'noun' },
      pron: 'ˈɔːr·dən·ɛr·i ˈɔːr·bɪt',
      definition: {
        no: 'Den gjentatte ruten i en vanlig uke, sett fra langt nok unna til at den ligner astronomi.',
        en: 'The repeating route of an ordinary week, seen from far enough away to look like astronomy.',
      },
    },
    {
      word: { no: 'Framtidsstøv', en: 'Future Dust' },
      pos: { no: 'substantiv', en: 'noun' },
      pron: 'ˈfjuː·tʃər dʌst',
      definition: {
        no: 'Støvet som kommer til å legge seg på tingene vi kjøper i dag.',
        en: 'The dust that will settle on the things we are buying today.',
      },
    },
    {
      word: { no: 'Avantgardistisk estetikk', en: 'Vanguard Aesthetics' },
      pos: { no: 'substantiv', en: 'noun' },
      pron: 'ˈvæn·gɑːrd ɛsˈθɛ·tɪks',
      definition: {
        no: 'Skjønnheten i ting som ankommer før de blir forstått.',
        en: 'The beauty of things arriving before they are understood.',
      },
    },
    {
      word: { no: 'Etterlys', en: 'Afterlight' },
      pos: { no: 'substantiv', en: 'noun' },
      pron: 'ˈæf·tər·laɪt',
      definition: {
        no: 'Lys som huskes snarere enn ses. Forveksles ofte med sommernatten i Oslo, som er det samme.',
        en: 'Light remembered rather than seen. Often confused with the summer night in Oslo, which is the same thing.',
      },
    },
    {
      word: { no: 'Spiralminne', en: 'Spiral Memory' },
      pos: { no: 'substantiv', en: 'noun' },
      pron: 'ˈspaɪ·rəl ˈmɛ·mə·ri',
      definition: {
        no: 'Et minne som vender tilbake i litt større målestokk hver gang, som om fortiden zoomet inn.',
        en: 'A memory that returns at a slightly larger scale every time, as if the past were zooming in.',
      },
    },
    {
      word: { no: 'Tidsslør', en: 'Time Veil' },
      pos: { no: 'substantiv', en: 'noun' },
      pron: 'taɪm veɪl',
      definition: {
        no: 'Den svake disen over fotografier som er eldre enn den som ser på dem.',
        en: 'The faint haze over photographs older than the person looking at them.',
      },
    },
    {
      word: { no: 'Gjenstridige framtider', en: 'Recalcitrant Futures' },
      pos: { no: 'substantiv, flertall', en: 'noun, plural' },
      pron: 'rɪˈkæl·sɪ·trənt ˈfjuː·tʃərz',
      definition: {
        no: 'Framtider som fortsetter å ankomme i feil rekkefølge.',
        en: 'Futures that keep arriving in the wrong order.',
      },
    },
  ],
};

/* ───────────────────────────── Memorabilia ───────────────────────────── */
export const memorabilia = {
  title: { no: 'Memorabilia', en: 'Memorabilia' },
  titleSans: true, // the heading in Helvetica Neue, like the blog
  entries: [
    {
      id: 'mormor',
      band: 'pink',
      image: placeholderPortrait({ band: 'pink', label: 'MORMOR' }),
      relation: { no: 'Mormor', en: 'Maternal grandmother' },
      name: '[Navn / Name]',
      years: '19__ – 20__',
      place: 'Oslo',
      keepsake: { no: 'Blå emaljekaffekjele', en: 'Blue enamel coffee pot' },
      memory: {
        no: 'Hun målte tiden i påfyll. Kjøkkenet hennes var det eneste stedet der klokka gikk saktere med vilje.',
        en: 'She measured time in refills. Her kitchen was the only place where the clock ran slow on purpose.',
      },
    },
    {
      id: 'morfar',
      band: 'green',
      image: placeholderPortrait({ band: 'green', label: 'MORFAR' }),
      relation: { no: 'Morfar', en: 'Maternal grandfather' },
      name: '[Navn / Name]',
      years: '19__ – 20__',
      place: 'Bergen',
      keepsake: { no: 'Lommeur som går fire minutter for sent', en: 'A pocket watch that runs four minutes late' },
      memory: {
        no: 'Han kom alltid fire minutter for sent, og alltid med en unnskyldning om stjernene.',
        en: 'He was always four minutes late, and always with an excuse about the stars.',
      },
    },
    {
      id: 'farmor',
      band: 'black',
      image: placeholderPortrait({ band: 'black', label: 'FARMOR' }),
      relation: { no: 'Farmor', en: 'Paternal grandmother' },
      name: '[Navn / Name]',
      years: '19__ – 20__',
      place: 'Trondheim',
      keepsake: { no: 'Hjemmestrikkede votter, én av hvert mønster', en: 'Hand-knitted mittens, one of each pattern' },
      memory: {
        no: 'Hun strikket aldri to like. «Hendene er ikke like heller,» sa hun.',
        en: '"Hands are not identical either," she said, and never knitted a matching pair.',
      },
    },
    {
      id: 'farfar',
      band: 'pink',
      image: placeholderPortrait({ band: 'pink', label: 'FARFAR' }),
      relation: { no: 'Farfar', en: 'Paternal grandfather' },
      name: '[Navn / Name]',
      years: '19__ – 20__',
      place: 'Nesodden',
      keepsake: { no: 'Fergerutetabell, 1971', en: 'Ferry timetable, 1971' },
      memory: {
        no: 'Han kunne rutetabellen utenat, men tok alltid den ferga som var vakrest.',
        en: 'He knew the timetable by heart, but always took whichever ferry was most beautiful.',
      },
    },
    {
      id: 'oldeforeldre',
      band: 'green',
      image: placeholderPortrait({ band: 'green', label: 'OLDEFORELDRE' }),
      relation: { no: 'Oldeforeldre og forfedre', en: 'Great-grandparents & ancestors' },
      name: '[Navn / Names]',
      years: '18__ – 19__',
      place: 'Trøndelag',
      keepsake: { no: 'Ett eneste fotografi', en: 'A single photograph' },
      memory: {
        no: 'Ingen husker lenger hvem som tok bildet. Alle husker hvordan det føles å se på det.',
        en: 'Nobody remembers who took the picture. Everyone remembers how it feels to look at it.',
      },
    },
  ],
};

/* ───────────────────────────────── Blog ───────────────────────────────── */
export const blog = {
  title: { no: 'Blogg', en: 'Blog' },
  titleSans: true, // the heading in Helvetica Neue, not the italic serif
  // kind: 'image' | 'diary' | 'fragment'
  posts: [
    {
      kind: 'image',
      band: 'pink',
      src: placeholderImage({ seed: 'blog-a', band: 'pink', variant: 'orbit', label: 'B-01' }),
      caption: { no: 'Studie for spiralen, blyant på kalkerpapir.', en: 'Study for the spiral, pencil on tracing paper.' },
      date: '2025-11-02',
    },
    {
      kind: 'diary',
      band: 'green',
      date: '2025-11-04',
      title: { no: 'Om å arkivere en tirsdag', en: 'On archiving a Tuesday' },
      body: {
        no: 'I dag prøvde jeg å fotografere ingenting spesielt. Det viste seg å være det vanskeligste motivet av alle. Alt ble spesielt i det øyeblikket jeg så på det.',
        en: 'Today I tried to photograph nothing in particular. It turned out to be the hardest subject of all. Everything became particular the moment I looked at it.',
      },
    },
    {
      kind: 'fragment',
      band: 'black',
      text: { no: 'Støv er bare tid som har landet.', en: 'Dust is just time that has landed.' },
    },
    {
      kind: 'image',
      band: 'green',
      src: placeholderImage({ seed: 'blog-b', band: 'green', variant: 'horizon', label: 'B-02', w: 720, h: 960 }),
      caption: { no: 'Fjorden fra ferga, kl. 07:42.', en: 'The fjord from the ferry, 07:42.' },
      date: '2025-11-06',
    },
    {
      kind: 'diary',
      band: 'pink',
      date: '2025-11-09',
      title: { no: 'Bestemors kjøkkenklokke', en: "Grandmother's kitchen clock" },
      body: {
        no: 'Klokka står fortsatt på 16:40. Jeg har bestemt meg for at det er arkivets offisielle tid. Alt som skjer etter 16:40 er framtid.',
        en: "The clock still says 16:40. I've decided that is the archive's official time. Everything that happens after 16:40 is the future.",
      },
    },
    {
      kind: 'image',
      band: 'black',
      src: placeholderLoop({ seed: 'blog-c', band: 'black', label: 'B-03 · LOOP' }),
      caption: { no: 'Testloop for spiralens sentrum.', en: "Test loop for the spiral's centre." },
      date: '2025-11-12',
    },
    {
      kind: 'fragment',
      band: 'pink',
      text: { no: 'Hvert vindu er en liten skjerm fra 1970.', en: 'Every window is a small screen from 1970.' },
    },
    {
      kind: 'diary',
      band: 'black',
      date: '2025-11-15',
      title: { no: 'Fibonacci på trikken', en: 'Fibonacci on the tram' },
      body: {
        no: 'Telte passasjerer på trikk 17: 1, 1, 2, 3, 5, 8. Så gikk alle av på Storo, og mønsteret var borte. Kanskje det er poenget.',
        en: 'Counted passengers on tram 17: 1, 1, 2, 3, 5, 8. Then everyone got off at Storo and the pattern was gone. Maybe that is the point.',
      },
    },
    {
      kind: 'image',
      band: 'pink',
      src: placeholderImage({ seed: 'blog-d', band: 'pink', variant: 'facade', label: 'B-04', w: 960, h: 960 }),
      caption: { no: 'Fasadestudie, Grünerløkka.', en: 'Facade study, Grünerløkka.' },
      date: '2025-11-18',
    },
    {
      kind: 'fragment',
      band: 'green',
      text: {
        no: 'Framtiden kommer alltid i feil rekkefølge. Jeg samler den likevel.',
        en: 'The future always arrives in the wrong order. I collect it anyway.',
      },
    },
    {
      kind: 'image',
      band: 'green',
      src: placeholderImage({ seed: 'blog-e', band: 'green', variant: 'orbit', label: 'B-05' }),
      caption: { no: 'Observatoriet i desember.', en: 'The observatory in December.' },
      date: '2025-11-22',
    },
    {
      kind: 'diary',
      band: 'green',
      date: '2025-11-26',
      title: { no: 'Spiralen er ferdig (nesten)', en: 'The spiral is finished (almost)' },
      body: {
        no: 'Rull innover og det slutter aldri. Det er det nærmeste jeg har kommet å tegne en uendelighet på et A4-ark.',
        en: 'Scroll inward and it never ends. It is the closest I have come to drawing infinity on a sheet of A4.',
      },
    },
  ],
};
