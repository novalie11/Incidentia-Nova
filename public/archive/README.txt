Put your own archive files here (images, screenshots, GIFs).

Then reference them in src/data/archiveItems.js, for example:

  {
    id: 'my-photo',
    type: 'image',              // 'image' | 'screenshot' | 'gif' | 'text'
    band: 'magenta',            // 'magenta' | 'cyan' | 'charcoal'
    src: '/archive/my-photo.jpg',
    title:       { no: 'Min tittel', en: 'My title' },
    description: { no: 'Beskrivelse …', en: 'Description …' },
    year: 2025,
    place: 'Oslo',
  },

Blog and Memorabilia images go in src/data/siteContent.js the same way.
