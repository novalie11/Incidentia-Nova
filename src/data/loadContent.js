/**
 * Reads the archive straight from the  content/  folder — no code editing needed.
 *
 *   content/
 *     kapitler.txt                  ← the eight chapters (and sub-chapters) the spiral is told in
 *     landing/                      ← the landing film (first video) — or, without one, the first image
 *     memorabilia/                  ← images and texts for the Memorabilia page
 *     spiral/
 *       01 rosa - Visuellt Bevis/   ← one folder per colour band
 *         _band.txt                 ← optional: English name, colour
 *         0100 navn.jpg             ← an asset (image, screenshot, GIF or video)
 *         0100 navn.txt             ← its text: title, year, place, chapter, description…
 *         ordbok/Glamour.txt        ← a dictionary word (type: ord) — shown as the word, defined on click
 *
 * Order along the spiral = chapter by chapter (content/kapitler.txt). Inside each sub-chapter
 * the colour bands are shuffled together, so items from different folders meet each other.
 * See content/LES-MEG.txt for the full guide.
 */

import { parseCoords } from '../lib/maps.js';

const MEDIA_EXT = /\.(jpe?g|png|gif|webp|avif|svg|mp4|webm|mov|m4v|pdf)$/i;
const VIDEO_EXT = /\.(mp4|webm|mov|m4v)$/i;

const spiralMedia = import.meta.glob('/content/spiral/**/*.{jpg,jpeg,png,gif,webp,avif,svg,mp4,webm,mov,m4v,JPG,JPEG,PNG,GIF,WEBP,MP4,MOV,M4V,pdf,PDF}', {
  eager: true,
  query: '?url',
  import: 'default',
});
// Small previews (800px WebP) made by Claude's optimise step: content/_thumbs/<same path>.webp
// The spiral, the blog and Memorabilia show these; the inspector shows the full file.
const thumbFiles = import.meta.glob('/content/_thumbs/**/*.webp', { eager: true, query: '?url', import: 'default' });
const thumbMap = Object.fromEntries(Object.entries(thumbFiles).map(([k, v]) => [k.normalize('NFC'), v]));
// width × height of every blog and Memorabilia picture (made by Claude's optimise step), so the
// page can hold each picture's place before it has loaded – the blog then no longer jumps while scrolling
import mediaSizes from './mediaSizes.json';
const sizeFor = (path) => (path ? mediaSizes[path.normalize('NFC')] : undefined);
const thumbFor = (path) =>
  path && !/\.gif$/i.test(path) ? thumbMap[path.normalize('NFC').replace(/^\/content\//, '/content/_thumbs/').replace(/\.[^./]+$/, '.webp')] : undefined;

const spiralText = import.meta.glob('/content/spiral/**/*.{txt,TXT,md}', { eager: true, query: '?raw', import: 'default' });
// the cursor («DU ER HER…») and the star («decayed star…») are not landing images – they are made into src/assets/
const landingMedia = import.meta.glob(['/content/landing/*.{jpg,jpeg,png,gif,webp,avif,svg,JPG,JPEG,PNG,GIF,WEBP}', '!**/DU ER HER*', '!**/decayed*', '!**/favicon*'], {
  eager: true,
  query: '?url',
  import: 'default',
});
const landingVideo = import.meta.glob('/content/landing/*.{mp4,webm,mov,m4v,MP4,WEBM,MOV,M4V}', {
  eager: true,
  query: '?url',
  import: 'default',
});
const memoMedia = import.meta.glob('/content/memorabilia/**/*.{jpg,jpeg,png,gif,webp,avif,svg,mp4,JPG,JPEG,PNG,GIF,WEBP,MP4,pdf,PDF}', {
  eager: true,
  query: '?url',
  import: 'default',
});
const memoText = import.meta.glob('/content/memorabilia/**/*.{txt,TXT,md}', { eager: true, query: '?raw', import: 'default' });
const chapterFile = import.meta.glob('/content/kapitler.txt', { eager: true, query: '?raw', import: 'default' });
const placementFile = import.meta.glob('/content/kapittel-plassering.txt', { eager: true, query: '?raw', import: 'default' });
const blogMedia = import.meta.glob('/content/blog/**/*.{jpg,jpeg,png,gif,webp,avif,svg,mp4,JPG,JPEG,PNG,GIF,WEBP,MP4,pdf,PDF}', {
  eager: true,
  query: '?url',
  import: 'default',
});
const blogText = import.meta.glob('/content/blog/**/*.{txt,TXT,md}', { eager: true, query: '?raw', import: 'default' });

/* Colour words a band folder can start with (after its number) */
const COLOUR_WORDS = {
  pink: 'pink', rosa: 'pink',
  green: 'green', gronn: 'green', grønn: 'green',
  black: 'black', svart: 'black',
  blue: 'blue', bla: 'blue', blå: 'blue',
  red: 'red', rod: 'red', rød: 'red',
};
const COLOURS = { pink: '#FF69C4', green: '#00FF00', black: '#000000', blue: '#0011FF', red: '#FF8DE4' };
const SIZES = { xxs: 0.45, xs: 0.6, s: 0.78, m: 1, l: 1.3, xl: 1.65, xxl: 2.1 };
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

const natural = (a, b) => a.localeCompare(b, 'nb', { numeric: true, sensitivity: 'base' });
const slug = (s) =>
  s
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/æ/gi, 'ae').replace(/ø/gi, 'o').replace(/å/gi, 'a')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
const stripNumber = (name) => name.replace(/^\s*\d+[\s._-]*/, '');
const stripId = (name) => name.replace(/\s*\[\d+\]\s*$/, '');

/**
 * Sidecar text format:
 *
 *   tittel: Etterglød, Karl Johans gate
 *   title: Afterglow, Karl Johans gate
 *   år: 2024
 *   sted: Oslo
 *   kapittel: 2.4
 *
 *   Norsk tekst …
 *
 *   --- EN ---
 *   English text …
 */
const KEY_ALIASES = {
  tittel: 'title_no', title_no: 'title_no', title: 'title_en', title_en: 'title_en',
  år: 'year', ar: 'year', year: 'year',
  sted: 'place', place: 'place',
  type: 'type', størrelse: 'size', storrelse: 'size', size: 'size',
  alt: 'alt', bildetekst: 'alt',
  beskrivelse: 'description_no', description_no: 'description_no', description: 'description_en', description_en: 'description_en',
  navn: 'label_no', name: 'label_en', label_no: 'label_no', label_en: 'label_en',
  farge: 'color', color: 'color', colour: 'color',
  kapittel: 'chapter', chapter: 'chapter',
  rekkefølge: 'order', rekkefolge: 'order', order: 'order', nr: 'order',
  norsk: 'word_no', ordklasse: 'pos_no', class: 'pos_en', uttale: 'pron', pron: 'pron',
  koordinater: 'coords', coordinates: 'coords', gps: 'coords', posisjon: 'coords',
  kilde: 'credit', kreditering: 'credit', credit: 'credit', source: 'credit',
  lyd: 'sound', sound: 'sound',
  lenke: 'link', link: 'link', ordbok: 'dict', dictionary: 'dict', samme_som: 'same',
};

export function parseSidecar(raw = '') {
  const lines = raw.replace(/^﻿/, '').replace(/\r\n?/g, '\n').split('\n');
  const meta = {};
  let i = 0;
  for (; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) {
      if (Object.keys(meta).length) { i++; break; }
      continue;
    }
    const m = line.match(/^\s*([\p{L}_]+)\s*:\s*(.*)$/u);
    const key = m && KEY_ALIASES[m[1].toLowerCase()];
    if (!key) break; // first non-"key: value" line starts the body
    meta[key] = m[2].trim();
  }
  const body = lines.slice(i).join('\n');
  const [no, en] = body.split(/^\s*-{2,}\s*(?:EN|ENGLISH|ENGELSK)\s*-{2,}\s*$/im);
  return { meta, no: (no || '').trim(), en: (en || '').trim() };
}

const both = (no, en) => (no || en ? { no: no || en, en: en || no } : null);

function guessType(file, meta) {
  if (/\.pdf$/i.test(file)) return 'pdf'; // a PDF opens in its own window
  if (meta.type) {
    const t = meta.type.toLowerCase();
    if (/skjerm|screen/.test(t)) return 'screenshot';
    if (/gif|loop/.test(t)) return 'gif';
    if (/video|film/.test(t)) return 'video';
    if (/tekst|text/.test(t)) return 'text';
    return 'image';
  }
  if (/\.pdf$/i.test(file)) return 'pdf';
  if (VIDEO_EXT.test(file)) return 'video';
  if (/\.gif$/i.test(file)) return 'gif';
  if (/skjermbilde|screenshot|screen shot/i.test(file)) return 'screenshot';
  return 'image';
}

function buildBand(folder, sidecar) {
  const name = stripNumber(folder).normalize('NFC'); // macOS stores å/ø/é decomposed in file names
  const [first] = name.split(/[\s_-]+/);
  const colourKey = COLOUR_WORDS[first?.toLowerCase()];
  const labelFromFolder = colourKey ? name.slice(first.length).replace(/^[\s_—–-]+/, '') : name;
  const { meta } = parseSidecar(sidecar);
  const key = colourKey || slug(name) || 'band'; // the key stays the folder's colour word, even when _band.txt sets another colour
  const color = meta.color ? COLOURS[COLOUR_WORDS[meta.color.toLowerCase()]] || meta.color : COLOURS[colourKey] || COLOURS.black;
  return {
    key,
    color,
    label: both(meta.label_no || labelFromFolder || name, meta.label_en),
  };
}

/* ───────────────────────── Chapters (content/kapitler.txt) ───────────────────────── */

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** A keyword matches a whole word; a keyword ending in * matches every word that starts with it. */
function keywordRegex(words) {
  const parts = words
    .map((w) => w.trim().toLowerCase())
    .filter(Boolean)
    .map((w) => (w.endsWith('*') ? `${escapeRe(w.slice(0, -1))}[\\p{L}\\p{N}'-]*` : escapeRe(w)));
  if (!parts.length) return null;
  return new RegExp(`(?<![\\p{L}\\p{N}])(?:${parts.join('|')})(?![\\p{L}\\p{N}])`, 'iu');
}

export function parseChapters(raw = '') {
  const chapters = [];
  let ch = null;
  let sub = null;
  let introLines = null;
  for (const lineRaw of raw.replace(/\r\n?/g, '\n').split('\n')) {
    const line = lineRaw.trimEnd();
    const h2 = line.match(/^##\s*([\d.]+)\s*\|\s*([^|]+?)\s*(?:\|\s*(.+?))?\s*$/);
    const h1 = !h2 && line.match(/^#\s*(\d+)\s*\|\s*([^|]+?)\s*(?:\|\s*(.+?))?\s*$/);
    if (h1) {
      ch = { num: Number(h1[1]), title: both(h1[2], h1[3]), intro: { no: [], en: [] }, subs: [] };
      chapters.push(ch);
      sub = null;
      introLines = ch.intro.no;
      continue;
    }
    if (!ch) continue;
    if (h2) {
      sub = { key: h2[1], title: both(h2[2], h2[3]), keywords: [], folders: [] };
      ch.subs.push(sub);
      introLines = null;
      continue;
    }
    const kv = line.match(/^\s*(nøkkelord|keywords|standard|default)\s*:\s*(.*)$/i);
    if (kv) {
      const target = sub || (ch.subs.length ? ch.subs[ch.subs.length - 1] : null);
      const list = kv[2].split(',').map((s) => s.trim()).filter(Boolean);
      if (target) /^(nøkkelord|keywords)$/i.test(kv[1]) ? target.keywords.push(...list) : target.folders.push(...list);
      continue;
    }
    if (introLines) {
      if (/^\s*-{2,}\s*(EN|ENGLISH|ENGELSK)\s*-{2,}\s*$/i.test(line)) { introLines = ch.intro.en; continue; }
      introLines.push(line);
    }
  }
  return chapters.map((c) => {
    const subs = c.subs.length ? c.subs : [{ key: `${c.num}`, title: c.title, keywords: [], folders: [] }];
    return {
      num: c.num,
      roman: ROMAN[c.num] || String(c.num),
      title: c.title,
      intro: both(c.intro.no.join('\n').trim(), c.intro.en.join('\n').trim()),
      subs: subs.map((s) => ({ ...s, re: keywordRegex(s.keywords), chapter: c.num })),
    };
  });
}

/* Stable pseudo-random number per string (same item → same place in the shuffle). */
function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Shuffle a group so the colour bands meet: stable random order, avoiding long runs of one colour. */
function mixBands(list) {
  // items with «rekkefølge: n» come first in that order; the rest are mixed after them
  const fixed = list.filter((it) => it.order).sort((a, b) => a.order - b.order);
  const rest = list.filter((it) => !it.order);
  return [...fixed, ...mixRest(rest)];
}

function mixRest(list) {
  // every colour is spread evenly through the group, with a little jitter so it feels random rather than striped
  const groups = {};
  [...list].sort((a, b) => hash(`mix:${a.id}`) - hash(`mix:${b.id}`)).forEach((it) => (groups[it.band] = groups[it.band] || []).push(it));
  const placed = [];
  Object.values(groups).forEach((g) =>
    g.forEach((it, i) => placed.push({ it, pos: (i + 0.15 + 0.7 * ((hash(`pos:${it.id}`) % 1000) / 1000)) / g.length })),
  );
  return placed.sort((a, b) => a.pos - b.pos).map((p) => p.it);
}

/* ───────────────────────── Loading ───────────────────────── */

function readFolderEntries(mediaMap, textMap, root) {
  // groups files by folder → base name
  const folders = new Map(); // folder → { sidecar, entries: Map(base → {media, text}) }
  const add = (path, kind, value) => {
    const parts = path.replace(root, '').split('/');
    const folder = parts.length > 1 ? parts[0] : '';
    const file = parts.length > 1 ? parts.slice(1).join('/') : parts[0];
    if (file.split('/').some((p) => p.startsWith('.'))) return;
    if (!folders.has(folder)) folders.set(folder, { sidecar: '', entries: new Map() });
    const f = folders.get(folder);
    if (/^_band\.(txt|md)$/i.test(file)) { f.sidecar = value; return; }
    if (file.split('/').pop().startsWith('_')) return; // _MAL…, _notes… are ignored
    const base = file.replace(/\.[^.]+$/, '');
    if (!f.entries.has(base)) f.entries.set(base, {});
    f.entries.get(base)[kind] = { file, value, path };
  };
  Object.entries(mediaMap).forEach(([p, url]) => MEDIA_EXT.test(p) && add(p, 'media', url));
  Object.entries(textMap).forEach(([p, raw]) => add(p, 'text', raw));
  return folders;
}

function load() {
  const chapters = parseChapters(Object.values(chapterFile)[0] || '');
  const subs = chapters.flatMap((c) => c.subs);
  const subByKey = Object.fromEntries(subs.map((s) => [s.key, s]));
  const chapterByNum = Object.fromEntries(chapters.map((c) => [String(c.num), c]));

  // content/kapittel-plassering.txt:  "2.4 | 01 rosa - Visuellt Bevis/kumlokk"
  const norm = (x) => x.normalize('NFC').trim().toLowerCase();
  const placement = {};
  (Object.values(placementFile)[0] || '').split(/\r?\n/).forEach((line) => {
    const m = line.match(/^\s*([\d.]+)\s*\|\s*(.+?)\s*$/);
    if (m) placement[norm(m[2])] = m[1];
  });

  const folders = readFolderEntries(spiralMedia, spiralText, /^\/content\/spiral\//);
  folders.delete(''); // files must sit inside a band folder

  const items = [];
  const bandDefs = {};
  const usedIds = new Set();
  [...folders.keys()].sort(natural).forEach((folder) => {
    const { sidecar, entries } = folders.get(folder);
    const band = buildBand(folder, sidecar);
    if (!entries.size) return; // empty band folders don't show up in the legend
    bandDefs[band.key] = { color: band.color, label: band.label };
    const folderNum = (folder.match(/^\s*(\d+)/) || [])[1];
    [...entries.keys()].sort(natural).forEach((base) => {
      const { media, text } = entries.get(base);
      const { meta, no, en } = parseSidecar(text?.value);
      const fileName = stripNumber(base.split('/').pop()) || base; // keeps the [Are.na id] so ids stay unique and stable
      const nice = stripId(fileName) || fileName;
      let id = slug(fileName) || slug(base) || `item-${items.length + 1}`;
      while (usedIds.has(id)) id = `${id}-${items.length + 1}`;
      usedIds.add(id);

      const isWord = !media && (/^(ord|word)$/i.test(meta.type || '') || /(^|\/)ordbok\//i.test(text?.file || ''));
      const type = media ? guessType(media.file, meta) : 'text';
      const title = both(meta.title_no, meta.title_en) || { no: nice, en: nice };
      const item = {
        id,
        type,
        band: band.key,
        title,
        year: meta.year || undefined,
        place: meta.place || undefined,
        scale: SIZES[meta.size?.toLowerCase()] ?? (Number(meta.size) || undefined),
        order: Number(String(meta.order || '').replace(',', '.')) || undefined, // «rekkefølge: 1» → first in its sub-chapter
        alt: meta.alt ? { no: meta.alt, en: meta.alt } : undefined,
        source: `${folder}/${media?.file || text?.file}`,
        untitled: !meta.title_no && !meta.title_en, // no title in the sheet: the picture speaks for itself
        sound: type === 'video' && /^(ja|yes|true|1)$/i.test(String(meta.sound || '').trim()) ? true : undefined, // «lyd: ja»: a film with sound and play buttons
      };
      if (isWord) {
        // the word follows the language chosen on the site: «norsk:» in Norwegian, «title:» in English
        const word = meta.title_en || meta.title_no || nice;
        const wordNo = meta.word_no || meta.title_no || word;
        item.isWord = true;
        item.text = { no: wordNo, en: word };
        item.word = { no: wordNo, en: word };
        item.title = { no: wordNo, en: word };
        item.pos = both(meta.pos_no, meta.pos_en);
        item.pron = meta.pron || undefined;
        item.description = both(no, en) || undefined;
      } else if (type === 'text') {
        item.text = both(no, en) || title;
        item.description = both(meta.description_no, meta.description_en) || undefined;
      } else {
        item.src = media.value;
        item.thumb = thumbFor(media.path);
        item.description = both(no, en) || both(meta.description_no, meta.description_en) || undefined;
        if (meta.dict) {
          // an image that is also a term in the dictionary (e.g. a Wikipedia page)
          item.isTerm = true;
          item.word = { no: meta.word_no || meta.dict, en: meta.dict };
          item.pos = both(meta.pos_no, meta.pos_en);
        }
      }
      if (meta.same) item.sameAs = meta.same;
      if (meta.coords) item.coords = parseCoords(meta.coords) || undefined;
      // the original source (Wikipedia, a website …): `lenke:` in the text file, or a complete «Kilde:» line
      const kilde = `${no}\n${en}`.match(/Kilde:\s*(\S+)/);
      const fromKilde = kilde && !/…/.test(kilde[1]) && !/^(www\.)?(google\.[a-z.]+\/search|youtube\.com\/watch)$/.test(kilde[1]) ? `https://${kilde[1].replace(/^https?:\/\//, '')}` : null;
      item.link = /^https?:\/\//.test(meta.link || '') ? meta.link : /^https?:\/\//.test(meta.credit || '') ? meta.credit : fromKilde || undefined;
      if (meta.credit && !/^https?:\/\//.test(meta.credit)) item.credit = meta.credit;
      if (item.link && item.description) {
        const strip = (t) => t.replace(/\s*Kilde:\s*\S+\s*/g, ' ').trim();
        item.description = both(strip(item.description.no), strip(item.description.en)) || undefined;
      }

      // ── which sub-chapter? 1) kapittel: in the text file 2) content/kapittel-plassering.txt 3) keywords 4) the folder's standard
      let sub = null;
      // «kapittel: 0» → before the story starts: the very first element on the spiral, ahead of chapter I
      if (/^0([.,]0*)?$/.test(String(meta.chapter || '').trim())) {
        item.prologue = true;
        items.push(item);
        return;
      }
      if (meta.chapter) {
        const k = meta.chapter.replace(',', '.').trim();
        sub = subByKey[k] || chapterByNum[k.split('.')[0]]?.subs[0] || null;
      }
      if (!sub) {
        const k = placement[norm(`${folder}/${base}`)];
        if (k) sub = subByKey[k] || chapterByNum[k.split('.')[0]]?.subs[0] || null;
      }
      if (!sub && subs.length) {
        const head = `${nice} ${tx2(title)}`.normalize('NFC');
        const body = `${tx2(item.text)} ${tx2(item.description)}`.normalize('NFC');
        sub = subs.find((s) => s.re && s.re.test(head)) || subs.find((s) => s.re && s.re.test(body)) || null;
      }
      if (!sub) sub = subs.find((s) => s.folders.includes(folderNum)) || null;
      item._sub = sub; // null → spread out below
      items.push(item);
    });
  });

  // ── Blog posts that have a chapter in the sheet (kapittel: 2.1) are also told on the spiral, in that sub-chapter
  //    (they stay on the blog too; the id is the same as on the blog, so a star on one is a star on both)
  const bandForSub = (sub) => {
    const keys = Object.keys(bandDefs);
    const hit = [...folders.keys()].find((f) => sub?.folders?.includes((f.match(/^\s*(\d+)/) || [])[1]));
    return hit ? buildBand(hit, folders.get(hit).sidecar).key : keys[0];
  };
  const blogFolders = readFolderEntries(blogMedia, blogText, /^\/content\/blog\//);
  [...blogFolders.keys()].sort(natural).forEach((folder) => {
    const { entries } = blogFolders.get(folder);
    [...entries.keys()].sort(natural).forEach((base) => {
      const { media, text } = entries.get(base);
      const { meta, no, en } = parseSidecar(text?.value);
      const k = String(meta.chapter || '').replace(',', '.').trim();
      if (!/^\d/.test(k)) return;
      const sub = subByKey[k] || chapterByNum[k.split('.')[0]]?.subs[0];
      if (!sub) return;
      const nice = stripId(stripNumber(base.split('/').pop())) || base;
      const type = media ? guessType(media.file, meta) : 'text';
      const title = both(meta.title_no, meta.title_en) || { no: nice, en: nice };
      const item = {
        id: `blogg-${slug(base) || base}`,
        type,
        band: bandForSub(sub),
        title,
        year: meta.year || undefined,
        place: meta.place || undefined,
        scale: SIZES[meta.size?.toLowerCase()] ?? (Number(meta.size) || undefined),
        order: Number(String(meta.order || '').replace(',', '.')) || undefined,
        coords: parseCoords(meta.coords) || undefined,
        source: `blog/${media?.file || text?.file}`,
        ...sourceOf(meta),
      };
      if (type === 'text') item.text = both(no, en) || title;
      else {
        item.src = media.value;
        item.thumb = thumbFor(media.path);
        item.description = both(no, en) || undefined;
      }
      if (usedIds.has(item.id)) return;
      usedIds.add(item.id);
      item._sub = sub;
      items.push(item);
    });
  });

  if (!chapters.length) return { items, bands: bandDefs, chapters };

  // elements before the story (kapittel: 0) stay out of the chapters and open the spiral
  const prologue = items.filter((it) => it.prologue);
  for (let i = items.length - 1; i >= 0; i--) if (items[i].prologue) items.splice(i, 1);

  // ── Elements no keyword placed are spread through all the chapters, each where its colour is rarest,
  //    so the folders meet one another along the whole spiral.
  const count = Object.fromEntries(subs.map((s) => [s.key, { total: 0 }]));
  items.forEach((it) => {
    if (!it._sub) return;
    const c = count[it._sub.key];
    c.total++;
    c[it.band] = (c[it.band] || 0) + 1;
  });
  items
    .filter((it) => !it._sub)
    .sort((a, b) => hash(`spread:${a.id}`) - hash(`spread:${b.id}`))
    .forEach((it) => {
      let best = null;
      let bestScore = Infinity;
      subs.forEach((s, i) => {
        const c = count[s.key];
        // prefer sub-chapters where this colour is rare and another colour dominates
        const domOther = Math.max(0, ...Object.entries(c).filter(([k]) => k !== 'total' && k !== it.band).map(([, v]) => v));
        const score = (c[it.band] || 0) + 0.15 * c.total - 0.35 * domOther + (hash(`${it.id}:${i}`) % 100) / 1000;
        if (score < bestScore) { bestScore = score; best = s; }
      });
      it._sub = best;
      count[best.key].total++;
      count[best.key][it.band] = (count[best.key][it.band] || 0) + 1;
    });
  items.forEach((it) => {
    const s = it._sub;
    delete it._sub;
    const c = chapterByNum[String(s.chapter)];
    it.chapter = { num: c.num, roman: c.roman, title: c.title };
    it.sub = { key: s.key, title: s.title };
  });

  // ── Tell the spiral chapter by chapter: a chapter card first, then each sub-chapter with its colours mixed
  bandDefs.kapittel = { color: '#000000', label: { no: 'Kapittel', en: 'Chapter' } };
  const ordered = [...prologue.sort((a, b) => (a.order || 0) - (b.order || 0))];
  chapters.forEach((c) => {
    ordered.push({
      id: `kapittel-${c.num}`,
      type: 'text',
      band: 'kapittel',
      isChapter: true,
      title: { no: `${c.roman}. ${c.title.no}`, en: `${c.roman}. ${c.title.en}` },
      text: { no: c.title.no, en: c.title.en },
      description: c.intro || undefined,
      chapter: { num: c.num, roman: c.roman, title: c.title },
      sub: { key: `${c.num}`, title: c.title },
      scale: 1.6,
      source: 'content/kapitler.txt',
    });
    c.subs.forEach((s) => ordered.push(...mixBands(items.filter((it) => it.sub?.key === s.key))));
  });
  const placed = new Set(ordered.map((i) => i.id));
  ordered.push(...items.filter((i) => !placed.has(i.id)));
  return { items: ordered, bands: bandDefs, chapters };
}

function tx2(v) {
  return v ? `${v.no || ''} ${v.en || ''}` : '';
}

/** `kilde:` (a name/credit, or a URL) and `lenke:` (a URL) from a text file's header. */
function sourceOf(meta) {
  const isUrl = (v) => /^https?:\/\//.test(v || '');
  return {
    credit: meta.credit && !isUrl(meta.credit) ? meta.credit : undefined,
    link: isUrl(meta.link) ? meta.link : isUrl(meta.credit) ? meta.credit : undefined,
  };
}

function loadMemorabilia() {
  const folders = readFolderEntries(memoMedia, memoText, /^\/content\/memorabilia\//);
  const out = [];
  [...folders.keys()].sort(natural).forEach((folder) => {
    const { entries } = folders.get(folder);
    [...entries.keys()].sort(natural).forEach((base) => {
      const { media, text } = entries.get(base);
      const { meta, no, en } = parseSidecar(text?.value);
      const nice = stripId(stripNumber(base.split('/').pop())) || base;
      out.push({
        id: slug(base) || base,
        kind: media ? (VIDEO_EXT.test(media.file) ? 'video' : 'image') : 'text',
        pdf: Boolean(media && /\.pdf$/i.test(media.file)),
        src: media?.value,
        thumb: thumbFor(media?.path),
        size: sizeFor(media?.path),
        title: both(meta.title_no, meta.title_en),
        text: both(no, en),
        year: meta.year,
        place: meta.place,
        coords: parseCoords(meta.coords) || undefined,
        ...sourceOf(meta),
        fallbackTitle: nice,
      });
    });
  });
  return out;
}

function loadBlog() {
  const folders = readFolderEntries(blogMedia, blogText, /^\/content\/blog\//);
  const out = [];
  [...folders.keys()].sort(natural).forEach((folder) => {
    const { entries } = folders.get(folder);
    [...entries.keys()].sort(natural).forEach((base) => {
      const { media, text } = entries.get(base);
      const { meta, no, en } = parseSidecar(text?.value);
      const title = both(meta.title_no, meta.title_en);
      const isDream = /^dr(ø|ø)m/i.test(stripNumber(base.split('/').pop()).normalize('NFC')) || /drømmerapport/i.test(meta.title_no || '');
      out.push({
        id: slug(base) || base,
        kind: media ? (VIDEO_EXT.test(media.file) ? 'video' : 'image') : isDream ? 'dream' : 'text',
        pdf: Boolean(media && /\.pdf$/i.test(media.file)),
        src: media?.value,
        thumb: thumbFor(media?.path),
        size: sizeFor(media?.path),
        title,
        text: both(no, en),
        coords: parseCoords(meta.coords) || undefined,
        place: meta.place,
        year: meta.year,
        ...sourceOf(meta),
      });
    });
  });
  return out;
}

export const content = load();
export const chapters = content.chapters;
// every term in the spiral, once: the ordbok/ words first, then other text pieces and images that are terms
export const dictionaryWords = (() => {
  const seen = new Set();
  const list = content.items.filter((i) => (i.isWord || i.isTerm) && !i.sameAs);
  list.sort((a, b) => Number(!/\/ordbok\//.test(a.source)) - Number(!/\/ordbok\//.test(b.source)));
  return list.filter((i) => {
    const k = (i.word?.en || i.text?.en || '').toLowerCase();
    if (!k || seen.has(k)) return false;
    seen.add(k);
    return true;
  });
})();
export const memorabiliaItems = loadMemorabilia();
// The blog and Memorabilia are one page («Blogg»): the posts of both folders, woven evenly into one stream
export const blogItems = (() => {
  const a = loadBlog();
  const b = loadMemorabilia().map((m) => ({ ...m, id: `memo-${m.id}`, fromMemorabilia: true }));
  const out = [];
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    // take from whichever list is further behind, relative to its own length
    if (j >= b.length || (i < a.length && i / a.length <= j / b.length)) out.push(a[i++]);
    else out.push(b[j++]);
  }
  return out;
})();
// The same blog posts in the shape of spiral items, so they can be starred and shown in «Mitt stjernesystem»
export const blogAsItems = blogItems.map((p, i) => {
  const isMedia = p.kind === 'image' || p.kind === 'video';
  const label = { no: p.kind === 'dream' ? 'Drømmerapport' : 'Blogg', en: p.kind === 'dream' ? 'Dream report' : 'Blog' };
  return {
    id: `blogg-${p.id}`,
    blogId: p.id,
    isBlog: true,
    type: p.pdf ? 'pdf' : isMedia ? p.kind : 'text',
    src: p.src,
    thumb: p.thumb,
    size: p.size,
    band: 'blog',
    title: p.title || label,
    untitled: !p.title, // a post without a title shows no heading in the side panel (only «◆ Blogg» above)
    credit: p.credit,
    link: p.link,
    text: isMedia ? undefined : p.text || { no: '', en: '' },
    description: isMedia ? p.text : undefined,
    coords: p.coords,
    place: p.place,
    order: i,
  };
});
export const landingVideoFromFolder = Object.keys(landingVideo).sort(natural).map((k) => landingVideo[k])[0] || null;
export const landingFromFolder = Object.keys(landingMedia).sort(natural).map((k) => landingMedia[k])[0] || null;
