/**
 * NOVA COSMOGRAFIA — content for the landing page and the four sub-pages.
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
  title: { no: 'Om NOVA COSMOGRAFIA', en: 'About NOVA COSMOGRAFIA' },
  subtitle: {
    no: 'En levende indeks og en tegneplate: en kosmografi over vanlige ting.',
    en: 'A living index and a drawing board: a cosmography of ordinary things.',
  },
  about: [
    {
      no: 'NOVA COSMOGRAFIA samler bilder, skjermbilder, loops og tekstfragmenter langs en logaritmisk spiral – den samme kurven som former snegleskall, galakser og minnets langsomme tilbakekomst. Rull innover for å gå dypere; rull utover for å se hvor langt du har kommet.',
      en: 'NOVA COSMOGRAFIA gathers images, screenshots, loops and text fragments along a logarithmic spiral — the same curve that shapes seashells, galaxies and the slow return of memory. Scroll inward to go deeper; scroll outward to see how far you have come.',
    },
    {
      no: 'Prosjektet er forankret i Oslo og i begrepet nystalgi: lengselen etter en nåtid mens den fortsatt pågår. Spiralen fortelles i åtte kapitler – fra visuelt bevis og vandring, via tid, romtid, natur, glamour og kopi, til magi og drøm. Fargene viser hvilken del av indeksen et element kommer fra; inne i hvert kapittel blandes de, så bevisene møter hverandre.',
      en: 'The project is rooted in Oslo and in the notion of newstalgia: a longing for the present while it is still happening. The spiral is told in eight chapters – from visual evidence and walking, through time, space-time, nature, glamour and copy, to magic and dream. The colours show which part of the index an element comes from; inside each chapter they are mixed, so the pieces of evidence meet one another.',
    },
    {
      no: 'NOVA COSMOGRAFIA er en indeks snarere enn et arkiv. Et arkiv bevarer; en indeks peker. Elementene her er spor og henvisninger – til steder i Oslo, til tekster, til fotografier og til samlingene på Are.na – ordnet slik at de kan slås opp, kobles sammen og leses i en ny rekkefølge. Spiralen er registeret, kapitlene er oppslagsordene, og hvert spor peker videre, slik en sprekk peker mot frosten som laget den.',
      en: 'NOVA COSMOGRAFIA is an index rather than an archive. An archive preserves; an index points. The elements here are traces and references – to places in Oslo, to texts, to photographs and to the collections on Are.na – arranged so they can be looked up, connected and read in a new order. The spiral is the register, the chapters are the headwords, and every trace points onward, the way a crack points to the frost that made it.',
    },
  ],
  howTo: {
    title: { no: 'Slik navigerer du', en: 'How to navigate' },
    items: [
      { no: 'Rull med musehjulet (eller sveip på mobil) for å reise gjennom spiralen, kapittel for kapittel.', en: 'Scroll the mouse wheel (or swipe on a phone) to travel through the spiral, chapter by chapter.' },
      { no: 'Hold musen over et element for å se det større.', en: 'Hover over an element to see it larger.' },
      { no: 'Klikk på et element for å åpne det i sidepanelet, med beskrivelse, kilde og sted.', en: 'Click an element to open it in the side panel, with its description, source and place.' },
      { no: 'Har et bilde et sted (⌖), kan du åpne det i kart-appen din og finne stedet i virkeligheten.', en: 'If an image has a place (⌖), you can open it in your map app and find the spot in real life.' },
      { no: 'Gi elementer en stjerne – de samles i din egen spiral under «Stjerner».', en: 'Give elements a star – they gather in a spiral of your own under «Stars».' },
      { no: 'Knappen øverst til venstre viser eller skjuler fortellingen.', en: 'The button at the top left shows or hides the story.' },
      { no: 'Bytt mellom norsk og engelsk med NO / EN-knappen.', en: 'Switch between Norwegian and English with the NO / EN button.' },
    ],
  },
  contact: {
    title: { no: 'Kontakt', en: 'Contact' },
    lines: [
      { label: { no: 'E-post', en: 'Email' }, value: '[din@epost.no]' },
      { label: { no: 'Instagram', en: 'Instagram' }, value: '[@brukernavn]' },
      { label: { no: 'Sted', en: 'Location' }, value: 'Oslo, Norge' },
    ],
  },
  colophon: {
    title: { no: 'Kolofon', en: 'Colophon' },
    text: {
      no: 'Satt i EB Garamond SC, Baskerville Italic og Adobe Garamond Pro Italic. Farger: grønn #00FF00 og rosa #FF00B3 med svart #000000 på helt hvitt #FFFFFF; aksenter i blått #0013FF og rødt #FF0000.',
      en: 'Set in EB Garamond SC, Baskerville Italic and Adobe Garamond Pro Italic. Colours: green #00FF00 and pink #FF00B3 with black #000000 on pure white #FFFFFF; accents in blue #0013FF and red #FF0000.',
    },
  },
};

/* ───────────────────────── The Newstalgic Dictionary ───────────────────────── */
export const dictionary = {
  kicker: { no: '02 — Ordbok', en: '02 — Dictionary' },
  title: {
    no: 'Den nystalgiske ordboken over hverdagslige romtid-ord',
    en: 'The Newstalgic Dictionary of Everyday Space-Time Words',
  },
  subtitle: {
    no: 'Glossar for Fremtidig Materiell Gjenstridighet & Avantgardistisk Estetikk',
    en: 'Glossary for Future Material Recalcitrance & Vanguard Aesthetics',
  },
  intro: {
    no: 'Et voksende leksikon av ord for ting som ennå ikke har navn. Ordene ligger også spredt langs spiralen – klikk på et ord der eller her for å se hvor det hører hjemme.',
    en: 'A growing lexicon of words for things that do not yet have names. The words are also scattered along the spiral – click a word there or here to see where it belongs.',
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
  kicker: { no: '03 — Memorabilia', en: '03 — Memorabilia' },
  title: { no: 'Ode til dem som kom før', en: 'Ode to Those Who Came Before' },
  subtitle: {
    no: 'Takknemlighet – for dem som kom før, for flaks og for hverdagens små gaver.',
    en: 'Gratitude – for those who came before, for luck, and for the small gifts of every day.',
  },
  ode: {
    no: [
      'For hendene som skrelte poteter i det gule lyset,',
      'for frakkene som fortsatt henger i gangen i hodene våre,',
      'for radiostemmene, bussbillettene, de bulkete kjelene –',
      'vi tar vare på dere her, på den langsomme siden av tiden,',
      'der ingenting kastes, bare brettes.',
    ],
    en: [
      'For the hands that peeled potatoes in the yellow light,',
      'for the coats still hanging in the hallway of our heads,',
      'for the radio voices, the bus tickets, the dented pots —',
      'we keep you here, on the slow side of time,',
      'where nothing is thrown away, only folded.',
    ],
  },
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
  kicker: { no: '04 — Blogg', en: '04 — Blog' },
  title: { no: 'Dagbok & fragmenter', en: 'Diary & Fragments' },
  subtitle: {
    no: 'Bilder, tekstbiter og drømmerapporter fra hverdagen rundt indeksen.',
    en: 'Images, text fragments and dream reports from the everyday life around the index.',
  },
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
