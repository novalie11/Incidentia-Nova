/** Interface labels in Norwegian (no) and English (en). */
export const ui = {
  enter: { no: 'Klikk hvor som helst for å gå inn', en: 'Click anywhere to enter' },
  spiral: { no: 'Spiral', en: 'Spiral' },
  information: { no: 'Informasjon', en: 'Information' },
  dictionary: { no: 'Den Nystalgiske Ordboken', en: 'The Newstalgic Dictionary' },
  memorabilia: { no: 'Memorabilia', en: 'Memorabilia' },
  blog: { no: 'Blogg', en: 'Blog' },
  stars: { no: 'Stjerner ★', en: 'Stars ★' },
  giveStar: { no: '☆ Gi en stjerne', en: '☆ Give a star' },
  starred: { no: '★ Stjernet – fjern', en: '★ Starred – remove' },
  starNote: { no: 'Stjernene dine samles på siden «Stjerner», der du kan laste dem ned.', en: 'Your stars are collected on the «Stars» page, where you can download them.' },
  backToSpiral: { no: '← Tilbake til spiralen', en: '← Back to the spiral' },
  hint: {
    no: 'Rull for å reise innover og utover. Dra et element til et annet sted på spiralen for å endre fortellingen.',
    en: 'Scroll to travel inward and outward. Drag an item to another place on the spiral to change the narrative.',
  },
  resetOrder: { no: 'Tilbakestill rekkefølgen', en: 'Reset the order' },
  language: { no: 'Språk', en: 'Language' },
  close: { no: 'Lukk', en: 'Close' },
  description: { no: 'Beskrivelse', en: 'Description' },
  type: { no: 'Type', en: 'Type' },
  band: { no: 'Fargebånd', en: 'Colour band' },
  year: { no: 'År', en: 'Year' },
  place: { no: 'Sted', en: 'Place' },
  previous: { no: '← Forrige', en: '← Previous' },
  next: { no: 'Neste →', en: 'Next →' },
  comments: { no: 'Kommentarer', en: 'Comments' },
  noComments: { no: 'Ingen kommentarer ennå. Bli den første.', en: 'No comments yet. Be the first.' },
  name: { no: 'Navn', en: 'Name' },
  namePlaceholder: { no: 'Valgfritt', en: 'Optional' },
  comment: { no: 'Kommentar', en: 'Comment' },
  commentPlaceholder: { no: 'Skriv en tanke, et minne, et ord …', en: 'Leave a thought, a memory, a word …' },
  submit: { no: 'Legg til kommentar', en: 'Add comment' },
  anonymous: { no: 'Anonym', en: 'Anonymous' },
  delete: { no: 'Slett', en: 'Delete' },
  commentsNote: {
    no: 'Kommentarer lagres kun i denne nettleseren.',
    en: 'Comments are stored in this browser only.',
  },
  landingMissing: {
    no: 'Plassholder — legg PNG-filen din her:',
    en: 'Placeholder — put your PNG file here:',
  },
};

/** Look up an interface label. */
export const t = (key, lang) => ui[key]?.[lang] ?? ui[key]?.en ?? key;

/** Pick the right language from a { no, en } object (falls back gracefully). */
export const tx = (obj, lang) => {
  if (obj == null) return '';
  if (typeof obj === 'string') return obj;
  return obj[lang] ?? obj.en ?? obj.no ?? '';
};

export const locale = (lang) => (lang === 'no' ? 'nb-NO' : 'en-GB');
