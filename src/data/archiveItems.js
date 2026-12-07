/**
 * NOVA COSMOGRAFIA — archive items shown on the spiral.
 *
 * HOW TO ADD YOUR OWN FILES
 * 1. Put the file in /public/archive/ (e.g. /public/archive/my-photo.jpg).
 * 2. Add (or edit) an entry below with  src: '/archive/my-photo.jpg'.
 * 3. The order of this list is the order along the spiral. Keep items of the
 *    same `band` next to each other — that is what forms the colour clusters.
 *
 * Fields
 *   id           unique, URL-safe string (used in the address bar and for comments)
 *   type         'image' | 'screenshot' | 'gif' | 'text'
 *   band         'pink' | 'green' | 'black'   (see BANDS)
 *   src          file path or data URI (not needed for type 'text')
 *   text         { no, en }  — only for type 'text'
 *   title        { no, en }
 *   description  { no, en }
 *   year, place  optional metadata shown in the sidebar
 *   seedComments optional starter comments (shown before visitors' own)
 */

import { content } from './loadContent.js';
import { placeholderImage, placeholderScreenshot, placeholderLoop } from './placeholders.js';

const SAMPLE_BANDS = {
  pink: {
    color: '#FF69C4',
    label: { no: 'Strålende skygger', en: 'Radiant Shadows' },
  },
  green: {
    color: '#00FF00',
    label: { no: 'Hverdagslig romtid', en: 'Everyday Space-Time' },
  },
  black: {
    color: '#000000',
    label: { no: 'Materielt minne', en: 'Material Memory' },
  },
};

export const TYPE_LABELS = {
  image: { no: 'Bilde', en: 'Image' },
  screenshot: { no: 'Skjermbilde', en: 'Screenshot' },
  gif: { no: 'GIF / loop', en: 'GIF / loop' },
  text: { no: 'Tekstfragment', en: 'Text fragment' },
  video: { no: 'Video', en: 'Video' },
};

const sampleItems = [
  /* ───────────────────────── MAGENTA · Radiant Shadows ───────────────────────── */
  {
    id: 'afterglow-karl-johan',
    type: 'image',
    band: 'pink',
    src: placeholderImage({ seed: 'afterglow', band: 'pink', variant: 'horizon', label: 'FIG. 01 — ETTERGLØD' }),
    title: { no: 'Etterglød, Karl Johans gate', en: 'Afterglow, Karl Johans gate' },
    description: {
      no: 'En lang eksponering av bulevarden klokken 22:14 i juni, når sola har gått ned, men nekter å forsvinne. Skyggene her gløder i stedet for å mørkne.',
      en: 'A long exposure of the boulevard at 22:14 in June, when the sun has set but refuses to leave. The shadows here glow instead of darkening.',
    },
    year: 2024,
    place: 'Oslo',
    seedComments: [
      { name: 'M.', text: 'Juni i Oslo er egentlig bare én lang skumring.', date: '2025-06-21T22:14:00Z' },
    ],
  },
  {
    id: 'tram-bell-loop',
    type: 'gif',
    band: 'pink',
    src: placeholderLoop({ seed: 'tram', band: 'pink', label: 'GIF · TRIKKEKLOKKE' }),
    title: { no: 'Trikkeklokke i loop', en: 'Tram Bell, Looping' },
    description: {
      no: 'En liten animert studie av klokka på trikken – en lyd som har overlevd alle som hørte den første gang.',
      en: 'A tiny animated study of the tram bell — a sound that has outlived everyone who first heard it.',
    },
    year: 2025,
    place: 'Oslo',
  },
  {
    id: 'fragment-lamp',
    type: 'text',
    band: 'pink',
    text: {
      no: 'Lyset som blir igjen i rommet etter at lampen er slått av – det er der arkivet begynner.',
      en: 'The light that stays in the room after the lamp is switched off — that is where the archive begins.',
    },
    title: { no: 'Fragment nr. 1', en: 'Fragment No. 1' },
    description: {
      no: 'Åpningslinjen i prosjektets arbeidsnotatbok.',
      en: "The opening line of the project's working notebook.",
    },
    year: 2023,
  },
  {
    id: 'index-of-rooms',
    type: 'screenshot',
    band: 'pink',
    src: placeholderScreenshot({ seed: 'rooms', band: 'pink', label: 'Index of Rooms', url: 'members.example.no/~rom/index.html' }),
    title: { no: 'Rom-indeks (personlig hjemmeside, 2003)', en: 'Index of Rooms (personal homepage, 2003)' },
    description: {
      no: 'Et rekonstruert skjermbilde av en tidlig personlig hjemmeside: hvert rom i en barndomsleilighet, hvert med sin egen gjestebok.',
      en: 'A reconstructed screenshot of an early personal homepage: every room of a childhood flat, each with its own guestbook.',
    },
    year: 2003,
  },
  {
    id: 'pink-hour-ekeberg',
    type: 'image',
    band: 'pink',
    src: placeholderImage({ seed: 'ekeberg', band: 'pink', variant: 'orbit', label: 'FIG. 05 — ROSA TIME' }),
    title: { no: 'Rosa time over Ekeberg', en: 'Pink Hour over Ekeberg' },
    description: {
      no: 'Byen sett fra åsen i det korte øyeblikket hvor alle vinduer lyser rosa samtidig.',
      en: 'The city seen from the hill in the brief moment when every window glows pink at once.',
    },
    year: 2022,
    place: 'Ekeberg, Oslo',
  },
  {
    id: 'window-study-toyen',
    type: 'image',
    band: 'pink',
    src: placeholderImage({ seed: 'window', band: 'pink', variant: 'facade', label: 'FIG. 06 — VINDU' }),
    title: { no: 'Vindusstudie, Tøyen', en: 'Window Study, Tøyen' },
    description: {
      no: 'Fasaden tegnet som et rutenett av tente og slukkede liv.',
      en: 'The facade drawn as a grid of lit and unlit lives.',
    },
    year: 2024,
    place: 'Tøyen, Oslo',
  },
  {
    id: 'definition-radiant-shadow',
    type: 'text',
    band: 'pink',
    text: {
      no: 'strålende skygge (s.) – ettersynet en gjenstand etterlater i et rom når den er fjernet.',
      en: 'radiant shadow (n.) — the afterimage an object leaves in a room once it has been removed.',
    },
    title: { no: 'Definisjon: Strålende skygge', en: 'Definition: Radiant Shadow' },
    description: {
      no: 'Fra Den Nystalgiske Ordboken. Se også undersiden for hele glossaret.',
      en: 'From The Newstalgic Dictionary. See the sub-page for the full glossary.',
    },
  },

  /* ───────────────────────── CYAN · Everyday Space-Time ───────────────────────── */
  {
    id: 'ring-line-orbit',
    type: 'gif',
    band: 'green',
    src: placeholderLoop({ seed: 'ring', band: 'green', label: 'GIF · RINGBANEN' }),
    title: { no: 'Ringbanen som omløpsbane', en: 'Ring Line as Orbit' },
    description: {
      no: 'T-banens ringlinje tegnet som en planetbane; én runde tilsvarer én helt vanlig tirsdag.',
      en: 'The metro ring line drawn as a planetary orbit; one loop equals one perfectly ordinary Tuesday.',
    },
    year: 2025,
    place: 'Oslo',
  },
  {
    id: 'calendar-week-47',
    type: 'screenshot',
    band: 'green',
    src: placeholderScreenshot({ seed: 'calendar', band: 'green', label: 'Uke 47', url: 'calendar.local/2007/w47' }),
    title: { no: 'Kalender, uke 47 (2007)', en: 'Calendar, Week 47 (2007)' },
    description: {
      no: 'Et skjermbilde av en skrivebordskalender der hver avtale fortsatt venter.',
      en: 'A screenshot of a desktop calendar where every appointment is still waiting.',
    },
    year: 2007,
  },
  {
    id: 'ferry-time-nesodden',
    type: 'image',
    band: 'green',
    src: placeholderImage({ seed: 'ferry', band: 'green', variant: 'horizon', label: 'FIG. 10 — FERGETID' }),
    title: { no: 'Fergetid, Nesodden', en: 'Ferry Time, Nesodden' },
    description: {
      no: 'Tjuetre minutter som føles lengre enn et år: pendlerferga som tidsmaskin.',
      en: 'Twenty-three minutes that feel longer than a year: the commuter ferry as a time machine.',
    },
    year: 2023,
    place: 'Oslofjorden',
    seedComments: [
      { name: 'Anon', text: 'Best when the fog makes the city disappear completely.', date: '2025-02-03T08:10:00Z' },
    ],
  },
  {
    id: 'fragment-tuesday',
    type: 'text',
    band: 'green',
    text: {
      no: 'Hver tirsdag er en liten planet. Vi går i bane rundt den, og glemmer at vi noen gang var der.',
      en: 'Every Tuesday is a small planet. We orbit it, then forget we were ever there.',
    },
    title: { no: 'Fragment nr. 2', en: 'Fragment No. 2' },
    description: {
      no: 'Skrevet på baksiden av en kvittering.',
      en: 'Written on the back of a receipt.',
    },
    year: 2024,
  },
  {
    id: 'observatory-garden',
    type: 'image',
    band: 'green',
    src: placeholderImage({ seed: 'observatory', band: 'green', variant: 'orbit', label: 'FIG. 12 — OBSERVATORIET' }),
    title: { no: 'Observatoriehagen', en: 'The Observatory Garden' },
    description: {
      no: 'Et gammelt observatorium midt i byen: et sted hvor himmelen en gang ble målt for hånd.',
      en: 'An old observatory in the middle of the city: a place where the sky was once measured by hand.',
    },
    year: 2021,
    place: 'Oslo',
  },
  {
    id: 'kitchen-clock',
    type: 'image',
    band: 'green',
    src: placeholderImage({ seed: 'clock', band: 'green', variant: 'facade', label: 'FIG. 13 — 16:40' }),
    title: { no: 'Kjøkkenklokke, stoppet på 16:40', en: 'Kitchen Clock, Stopped at 16:40' },
    description: {
      no: 'Ingen har skiftet batteriet. Det føles som et valg.',
      en: 'Nobody has changed the battery. It feels like a decision.',
    },
    year: 2019,
  },
  {
    id: 'definition-space-time',
    type: 'text',
    band: 'green',
    text: {
      no: 'hverdagslig romtid (s.) – den elastiske varigheten i venterom, ved busstopp og de siste ti minuttene før skoleslutt.',
      en: 'everyday space-time (n.) — the elastic duration of waiting rooms, bus stops and the last ten minutes before school ends.',
    },
    title: { no: 'Definisjon: Hverdagslig romtid', en: 'Definition: Everyday Space-Time' },
    description: {
      no: 'Fra Den Nystalgiske Ordboken.',
      en: 'From The Newstalgic Dictionary.',
    },
  },

  /* ───────────────────────── CHARCOAL · Material Memory ───────────────────────── */
  {
    id: 'blue-enamel-pot',
    type: 'image',
    band: 'black',
    src: placeholderImage({ seed: 'pot', band: 'black', variant: 'orbit', label: 'FIG. 15 — KAFFEKJELE' }),
    title: { no: 'Blå emaljekaffekjele', en: 'Blue Enamel Coffee Pot' },
    description: {
      no: 'Bestemors kjele, bulket på venstre side. Den lukter fortsatt svakt av søndag.',
      en: "Grandmother's pot, dented on the left side. It still smells faintly of Sunday.",
    },
    year: 1968,
  },
  {
    id: 'typewriter-return',
    type: 'gif',
    band: 'black',
    src: placeholderLoop({ seed: 'typewriter', band: 'black', label: 'GIF · LINJESKIFT' }),
    title: { no: 'Skrivemaskinens linjeskift', en: 'Typewriter Carriage Return' },
    description: {
      no: 'Bevegelsen som gjorde slutten på hver linje til en liten avgang.',
      en: 'The movement that turned the end of every line into a small departure.',
    },
    year: 2025,
  },
  {
    id: 'card-catalogue',
    type: 'screenshot',
    band: 'black',
    src: placeholderScreenshot({ seed: 'catalogue', band: 'black', label: 'Kortkatalog', url: 'archive.example.no/katalog?skuff=17' }),
    title: { no: 'Kortkatalog, digitalisert', en: 'Card Catalogue, Digitised' },
    description: {
      no: 'Et skannet bibliotekskort med tre generasjoner håndskrift i margen.',
      en: 'A scanned library card with three generations of handwriting in the margin.',
    },
    year: 1987,
  },
  {
    id: 'fragment-recalcitrance',
    type: 'text',
    band: 'black',
    text: {
      no: 'Materiell gjenstridighet: stolen som nekter å bli kastet, frakken som nekter å slutte å lukte av ham.',
      en: 'Material recalcitrance: the chair that refuses to be thrown away, the coat that refuses to stop smelling of him.',
    },
    title: { no: 'Fragment nr. 3', en: 'Fragment No. 3' },
    description: {
      no: 'Notat etter å ha ryddet et loft.',
      en: 'A note written after clearing out an attic.',
    },
    year: 2022,
  },
  {
    id: 'concrete-facade',
    type: 'image',
    band: 'black',
    src: placeholderImage({ seed: 'concrete', band: 'black', variant: 'facade', label: 'FIG. 19 — BETONG' }),
    title: { no: 'Betongfasade, Grønland', en: 'Concrete Facade, Grønland' },
    description: {
      no: 'Et modulært rutenett av betong som har sett mer enn det forteller.',
      en: 'A modular concrete grid that has seen more than it lets on.',
    },
    year: 2024,
    place: 'Grønland, Oslo',
  },
  {
    id: 'letter-1964',
    type: 'image',
    band: 'black',
    src: placeholderImage({ seed: 'letter', band: 'black', variant: 'horizon', label: 'FIG. 20 — BREV 1964' }),
    title: { no: 'Brev fra 1964', en: 'Letter from 1964' },
    description: {
      no: 'Et brev som ble sendt, men aldri åpnet. Konvolutten er en tidskapsel i seg selv.',
      en: 'A letter that was sent but never opened. The envelope is a time capsule in itself.',
    },
    year: 1964,
  },
  {
    id: 'definition-vanguard',
    type: 'text',
    band: 'black',
    text: {
      no: 'avantgardistisk estetikk (s.) – skjønnheten i ting som ankommer før de blir forstått.',
      en: 'vanguard aesthetics (n.) — the beauty of things arriving before they are understood.',
    },
    title: { no: 'Definisjon: Avantgardistisk estetikk', en: 'Definition: Vanguard Aesthetics' },
    description: {
      no: 'Fra Den Nystalgiske Ordboken.',
      en: 'From The Newstalgic Dictionary.',
    },
  },
];

/**
 * Your own archive (content/spiral/…) replaces the samples as soon as it holds
 * at least one item. Until then the sample items below are shown.
 */
export const usingOwnArchive = content.items.length > 0;
export const archiveItems = usingOwnArchive ? content.items : sampleItems;
export const BANDS = {
  ...(usingOwnArchive ? content.bands : SAMPLE_BANDS),
  // blog posts that a visitor has starred, shown in «Mitt stjernesystem»
  blog: { color: '#FFB3DF', label: { no: 'Blogg', en: 'Blog' } },
};
