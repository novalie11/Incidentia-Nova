import SourceLine from '../components/SourceLine.jsx';
import { markArt } from '../lib/artCheck.js';
import { blog as c } from '../data/siteContent.js';
import { BANDS } from '../data/archiveItems.js';
import { blogItems } from '../data/loadContent.js';
import { tx, locale } from '../i18n.js';
import SubPage from '../components/SubPage.jsx';
import { askTilt, startFoil } from '../lib/foil.js';
import PlaceLink from '../components/PlaceLink.jsx';
import { StarToggle } from '../components/StarIcon.jsx';
import { useStars } from '../lib/hooks.js';
import { useEffect, useMemo, useState, useRef } from 'react';

/** Fisher–Yates: a fresh random order. */
const shuffle = (list) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const ACCENTS = ['#FF69C4', '#00FF00', '#0011FF', '#000000', '#FF8DE4'];

const fmt = (iso, lang) => {
  try {
    return new Intl.DateTimeFormat(locale(lang), { dateStyle: 'long' }).format(new Date(`${iso}T12:00:00`));
  } catch {
    return iso;
  }
};

/** Posts come from content/blog/ (images, blog texts and dream reports). Falls back to siteContent.js. */
/** A click on a picture on the blog shows it large; ← → step through the pictures, Esc or a click closes it. */
function Lightbox({ list, index, setIndex, lang }) {
  const p = list[index];
  const foilRef = useRef(null);
  useEffect(() => startFoil(foilRef.current), [index]);
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setIndex(null);
      if (e.key === 'ArrowRight') setIndex((i) => (i + 1) % list.length);
      if (e.key === 'ArrowLeft') setIndex((i) => (i - 1 + list.length) % list.length);
    };
    window.addEventListener('keydown', onKey);
    document.body.classList.add('has-lightbox');
    return () => { window.removeEventListener('keydown', onKey); document.body.classList.remove('has-lightbox'); };
  }, [list.length, setIndex]);
  if (!p) return null;
  const step = (d) => (e) => { e.stopPropagation(); setIndex((i) => (i + d + list.length) % list.length); };
  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={p.title ? tx(p.title, lang) : lang === 'no' ? 'Bilde' : 'Picture'} onClick={() => setIndex(null)}>
      <button type="button" className="lightbox__close" onClick={() => setIndex(null)} aria-label={lang === 'no' ? 'Lukk' : 'Close'}>×</button>
      {list.length > 1 && <button type="button" className="lightbox__nav lightbox__nav--prev" onClick={step(-1)} aria-label={lang === 'no' ? 'Forrige' : 'Previous'}>←</button>}
      <figure className="lightbox__figure">{/* a click on the picture closes it too, like the × */}
        {p.kind === 'video' ? (
          <video key={p.id} src={p.src} muted loop autoPlay playsInline controls onClick={(e) => e.stopPropagation()} />
        ) : (
          <span className="foil" ref={foilRef}>
            <img key={p.id} src={p.src} onLoad={markArt} alt={p.title ? tx(p.title, lang) : ''} />
            <span className="foil__sheen" aria-hidden="true" />
          </span>
        )}
        {(p.title || p.text) && (
          <figcaption>
            {p.title && <span className="mono">{tx(p.title, lang)}</span>}
            {p.text && <span>{tx(p.text, lang)}</span>}
          </figcaption>
        )}
      </figure>
      {list.length > 1 && <button type="button" className="lightbox__nav lightbox__nav--next" onClick={step(1)} aria-label={lang === 'no' ? 'Neste' : 'Next'}>→</button>}
    </div>
  );
}

function FolderPosts({ lang }) {
  const stars = useStars();
  // a new, random order every time the blog is opened
  const items = useMemo(() => shuffle(blogItems), []);
  const pictures = items.filter((p) => (p.kind === 'image' || p.kind === 'video') && !p.pdf);
  const [open, setOpen] = useState(null); // index in `pictures`
  const star = (p) => <StarToggle on={stars.has(`blogg-${p.id}`)} onToggle={() => stars.toggle(`blogg-${p.id}`)} lang={lang} />;
  return (
    <div className="blog-grid">
      {items.map((p, i) => {
        const style = { '--accent': ACCENTS[i % ACCENTS.length] };
        if (p.kind === 'image' || p.kind === 'video') {
          return (
            <figure
              key={p.id}
              className={`post post--image is-zoomable ${p.pdf ? 'post--pdf' : ''}`}
              style={style}
              onClick={() => { if (p.pdf) { window.open(p.src, '_blank', 'noopener'); return; } askTilt(); setOpen(pictures.indexOf(p)); }}
              title={p.pdf ? (lang === 'no' ? 'Åpne PDF-en i et nytt vindu' : 'Open the PDF in a new window') : lang === 'no' ? 'Klikk for å se større' : 'Click to see it larger'}
            >
              {p.pdf && <span className="pdf-badge mono">PDF ↗</span>}
              {star(p)}
              {p.kind === 'video' ? (
                <video src={p.src} muted loop autoPlay playsInline width={p.size?.[0]} height={p.size?.[1]} style={p.size ? { aspectRatio: `${p.size[0]} / ${p.size[1]}` } : undefined} />
              ) : (
                p.pdf && !p.thumb ? <span className="pdf-card">PDF{p.title ? ` · ${tx(p.title, lang)}` : ''}</span> : <img src={p.thumb || p.src} onLoad={markArt} alt={p.title ? tx(p.title, lang) : ''} loading="lazy" decoding="async" width={p.size?.[0]} height={p.size?.[1]} style={p.size ? { aspectRatio: `${p.size[0]} / ${p.size[1]}` } : undefined} />
              )}
              {(p.title || p.text || p.coords || p.year || p.credit || p.link) && (
                <figcaption>
                  {p.title && <span className="mono">{tx(p.title, lang)}</span>}
                  {p.text && tx(p.text, lang)}
                  {p.coords && <PlaceLink coords={p.coords} place={p.place} lang={lang} compact />}
                  <SourceLine year={p.year} credit={p.credit} link={p.link} lang={lang} />
                </figcaption>
              )}
            </figure>
          );
        }
        // short words and quotes get their own class (post--short)
        const short = (p.text ? tx(p.text, lang) : '').length <= 120 ? 'post--short' : '';
        if (p.kind === 'dream' || p.title) {
          return (
            <article key={p.id} className={`post post--diary ${p.kind === 'dream' ? 'post--dream' : ''} ${short}`} style={style}>
              {star(p)}
              {p.title && <span className="mono post__label">{tx(p.title, lang)}</span>}
              <p>{p.text ? tx(p.text, lang) : ''}</p>
              <SourceLine year={p.year} credit={p.credit} link={p.link} lang={lang} />
            </article>
          );
        }
        return (
          <blockquote key={p.id} className={`post post--fragment ${short}`} style={style}>
            {star(p)}
            {p.text ? tx(p.text, lang) : ''}
            <SourceLine year={p.year} credit={p.credit} link={p.link} lang={lang} />
          </blockquote>
        );
      })}
      {open !== null && <Lightbox list={pictures} index={open} setIndex={setOpen} lang={lang} />}
    </div>
  );
}

export default function Blog({ lang }) {
  if (blogItems.length) {
    return (
      <SubPage content={c} lang={lang} wide className="subpage--blog">
        <FolderPosts lang={lang} />
      </SubPage>
    );
  }
  return (
    <SubPage content={c} lang={lang} wide className="subpage--blog">
      <div className="blog-grid">
        {c.posts.map((p, i) => {
          const style = { '--accent': BANDS[p.band]?.color ?? '#000000' };
          if (p.kind === 'image') {
            return (
              <figure key={i} className="post post--image" style={style}>
                <img src={p.thumb || p.src} alt={tx(p.caption, lang)} loading="lazy" />
                <figcaption>
                  <span className="mono">{fmt(p.date, lang)}</span>
                  {tx(p.caption, lang)}
                </figcaption>
              </figure>
            );
          }
          if (p.kind === 'diary') {
            return (
              <article key={i} className="post post--diary" style={style}>
                <time className="mono" dateTime={p.date}>
                  {fmt(p.date, lang)}
                </time>
                <h2>{tx(p.title, lang)}</h2>
                <p>{tx(p.body, lang)}</p>
              </article>
            );
          }
          return (
            <blockquote key={i} className="post post--fragment" style={style}>
              {tx(p.text, lang)}
            </blockquote>
          );
        })}
      </div>
    </SubPage>
  );
}
