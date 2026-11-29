import { useState } from 'react';
import { BANDS } from '../data/archiveItems.js';
import { tx, locale } from '../i18n.js';
import { useStars } from '../lib/hooks.js';
import AssetView from '../components/AssetView.jsx';
import StarIcon, { STAR_SRC } from '../components/StarIcon.jsx';

const c = {
  kicker: { no: '05 — Stjerner', en: '05 — Stars' },
  title: { no: 'Mitt stjernesystem', en: 'My Star System' },
  subtitle: {
    no: 'Blokkene du har gitt en stjerne, i din egen spiral. Dra dem for å endre rekkefølgen, og last dem ned som PDF eller JPG.',
    en: 'The blocks you have given a star, in a spiral of your own. Drag them to change the order, and download them as a PDF or a JPG.',
  },
};

const L = {
  empty: {
    no: 'Du har ingen stjerner ennå. Åpne et element på spiralen og trykk «Gi en stjerne». Du kan også gi stjerner til innlegg i bloggen.',
    en: 'You have no stars yet. Open an element on the spiral and press «Give a star». You can also star posts on the blog.',
  },
  pdf: { no: 'Last ned PDF', en: 'Download PDF' },
  jpg: { no: 'Last ned JPG', en: 'Download JPG' },
  clear: { no: 'Fjern alle', en: 'Remove all' },
  remove: { no: 'Fjern stjerne', en: 'Remove star' },
  open: { no: 'Vis på spiralen', en: 'Show on the spiral' },
  back: { no: '← Tilbake til fortellingen', en: '← Back to the story' },
  making: { no: 'Lager bildet …', en: 'Making the image …' },
  jpgFail: {
    no: 'JPG kunne ikke lages her (nettleseren stopper det når siden åpnes som en lokal fil). Bruk PDF, eller prøv igjen når nettstedet ligger på nett.',
    en: 'The JPG could not be made here (the browser blocks it when the page is opened as a local file). Use PDF, or try again once the site is online.',
  },
  count: { no: (n) => `${n} ${n === 1 ? 'stjerne' : 'stjerner'}`, en: (n) => `${n} ${n === 1 ? 'star' : 'stars'}` },
};

const loadImageOnce = (src, cors) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    if (cors) img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
// first as a "clean" image (needed to save the JPG); if the browser refuses, load it plainly
const loadImage = (src) => loadImageOnce(src, true).catch(() => loadImageOnce(src, false));

function wrap(ctx, text, maxWidth) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let line = '';
  words.forEach((w) => {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = w; } else line = test;
  });
  if (line) lines.push(line);
  return lines;
}

/** Draws the stars as one poster (JPG): a grid of the blocks with their titles. */
async function makeJpg(items, lang) {
  const starImg = await loadImage(STAR_SRC).catch(() => null);
  const W = 2400, pad = 120, cols = items.length > 8 ? 4 : 3, gap = 48;
  const cell = (W - pad * 2 - gap * (cols - 1)) / cols;
  const rows = Math.ceil(items.length / cols);
  const head = 320, caption = 110;
  const H = head + rows * (cell + caption + gap) + pad;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#000000';
  ctx.font = 'italic 96px Baskerville, "Libre Baskerville", serif';
  ctx.fillText(tx(c.title, lang), pad, pad + 70);
  ctx.font = '32px "EB Garamond", Garamond, serif';
  ctx.fillStyle = '#FF00B3';
  const date = new Intl.DateTimeFormat(locale(lang), { dateStyle: 'long' }).format(new Date());
  ctx.fillText(`NOVA COSMOGRAFIA · ${L.count[lang](items.length)} · ${date}`, pad, pad + 140);

  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    const x = pad + (i % cols) * (cell + gap);
    const y = head + Math.floor(i / cols) * (cell + caption + gap);
    const color = BANDS[it.band]?.color || '#000000';
    if (it.src && it.type !== 'video') {
      try {
        const img = await loadImage(it.src);
        const s = Math.min(cell / img.width, cell / img.height);
        const w = img.width * s, h = img.height * s;
        ctx.drawImage(img, x + (cell - w) / 2, y + (cell - h) / 2, w, h);
      } catch {
        ctx.strokeStyle = color; ctx.strokeRect(x, y, cell, cell);
      }
    } else {
      ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.strokeRect(x, y, cell, cell);
      ctx.fillStyle = color; ctx.fillRect(x, y, 14, cell);
      ctx.fillStyle = '#000000';
      ctx.font = 'italic 40px Baskerville, "Libre Baskerville", serif';
      wrap(ctx, tx(it.text, lang), cell - 80).slice(0, 9).forEach((l, n) => ctx.fillText(l, x + 44, y + 80 + n * 52));
    }
    if (starImg) ctx.drawImage(starImg, x, y + cell + 16, 32, 32);
    ctx.fillStyle = '#000000';
    ctx.font = 'italic 30px Baskerville, "Libre Baskerville", serif';
    wrap(ctx, tx(it.title, lang), cell - 44).slice(0, 2).forEach((l, n) => ctx.fillText(l, x + 40, y + cell + 44 + n * 36));
  }
  // throws a SecurityError when the browser treats the images as foreign (e.g. opened as a local file)
  return new Promise((resolve, reject) => {
    try {
      cv.toBlob((b) => (b ? resolve(b) : reject(new Error('blob'))), 'image/jpeg', 0.92);
    } catch (e) {
      reject(e);
    }
  });
}

/** Left column of the star spiral: what it is, how many, and the downloads. */
export function StarsPanel({ lang, items, compact }) {
  const { clear } = useStars();
  const [status, setStatus] = useState(null);
  const stop = (e) => e.stopPropagation();

  const downloadPdf = () => {
    document.body.classList.add('print-stars');
    const done = () => { document.body.classList.remove('print-stars'); window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    window.print();
  };

  const downloadJpg = async () => {
    setStatus('making');
    try {
      const blob = await makeJpg(items, lang);
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = lang === 'no' ? 'mine-stjerner-nova-cosmografia.jpg' : 'my-stars-nova-cosmografia.jpg';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      setStatus(null);
    } catch {
      setStatus('fail');
    }
  };

  return (
    <nav className={compact ? 'story-bar stars-panel--compact' : 'story-nav stars-panel'} aria-label={tx(c.title, lang)} onPointerDown={stop}>
      <p className="story-nav__kicker mono">{tx(c.kicker, lang)}</p>
      <h2 className="stars-panel__title">{tx(c.title, lang)}</h2>
      {!compact && <p className="story-nav__intro stars-panel__intro">{tx(c.subtitle, lang)}</p>}
      <p className="mono stars-panel__count"><StarIcon /> {L.count[lang](items.length)}</p>
      {items.length === 0 ? (
        <p className="story-nav__intro stars-panel__intro">{tx(L.empty, lang)}</p>
      ) : (
        <div className="stars-panel__actions">
          <button type="button" className="btn btn--solid" onClick={downloadPdf}>{tx(L.pdf, lang)}</button>
          <button type="button" className="btn" onClick={downloadJpg} disabled={status === 'making'}>
            {status === 'making' ? tx(L.making, lang) : tx(L.jpg, lang)}
          </button>
          <button type="button" className="btn btn--small" onClick={clear}>{tx(L.clear, lang)}</button>
        </div>
      )}
      {status === 'fail' && <p className="stars__fail">{tx(L.jpgFail, lang)}</p>}
      <a className="story-nav__next mono" href="#/spiral">{tx(L.back, lang)}</a>
    </nav>
  );
}

/** Not shown on screen — this is what «Download PDF» prints. */
export function StarsPrintSheet({ lang, items }) {
  return (
    <div className="stars-print" aria-hidden="true">
      <p className="stars-sheet__print-head">
        NOVA COSMOGRAFIA — {tx(c.title, lang)} · {L.count[lang](items.length)}
      </p>
      <div className="stars-grid">
        {items.map((it) => (
          <figure key={it.id} className="star-card" style={{ '--accent': BANDS[it.band]?.color || '#000000' }}>
            <div className="star-card__media">
              <AssetView item={it} lang={lang} variant="full" />
            </div>
            <figcaption>
              <span className="star-card__star"><StarIcon /></span>
              <span className="star-card__title">{tx(it.title, lang)}</span>
              {it.chapter && (
                <span className="mono star-card__chapter">
                  {it.chapter.roman}. {tx(it.chapter.title, lang)}
                </span>
              )}
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
