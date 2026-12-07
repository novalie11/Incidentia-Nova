import { useEffect, useRef, useState } from 'react';
import { archiveItems, BANDS, TYPE_LABELS } from '../data/archiveItems.js';
import { t, tx, locale } from '../i18n.js';
import { useStars } from '../lib/hooks.js';
import AssetView from './AssetView.jsx';
import { RichCredit } from '../lib/credit.jsx';
import PlaceLink from './PlaceLink.jsx';
import StarIcon, { StarToggle } from './StarIcon.jsx';

const mod = (k, n) => ((k % n) + n) % n;

function formatDate(iso, lang) {
  try {
    return new Intl.DateTimeFormat(locale(lang), { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso));
  } catch {
    return iso;
  }
}

/** Under the caption: only says whether the element has a star (the star itself sits in the picture's corner). */
function StarStatus({ item, lang }) {
  const { has } = useStars();
  const on = has(item.id);
  return (
    <p className={`star-status mono ${on ? 'is-on' : ''}`}>
      <StarIcon off={!on} />{' '}
      {on ? (
        <>
          {lang === 'no' ? 'Stjernet – ligger i ' : 'Starred – in '}
          <a href="#/stars">{t('stars', lang)}</a>
        </>
      ) : lang === 'no' ? 'Ikke stjernet' : 'Not starred'}
    </p>
  );
}

/** The same star toggle as on the blog, in the top right corner of the picture. */
function CornerStar({ item, lang }) {
  const { has, toggle } = useStars();
  return <StarToggle on={has(item.id)} onToggle={() => toggle(item.id)} lang={lang} className="star-toggle--inspector" />;
}

/** Interface 3 — the right-hand 50vw sidebar showing one asset. */
export default function Inspector({ item, items, lang, setLang, onClose, onNavigate }) {
  const last = useRef(item);
  if (item) last.current = item;
  const shown = item || last.current;
  const open = Boolean(item);
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollTo(0, 0);
  }, [item?.id]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  // phones: swipe left for the next element, right for the previous one
  const touch = useRef(null);
  const onTouchStart = (e) => {
    if (e.touches.length !== 1 || e.target.closest('input, textarea, video, audio')) { touch.current = null; return; }
    touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now() };
  };
  const onTouchEnd = (e, prevId, nextId) => {
    const s = touch.current;
    touch.current = null;
    if (!s || !open) return;
    const dx = e.changedTouches[0].clientX - s.x;
    const dy = e.changedTouches[0].clientY - s.y;
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5 || Date.now() - s.t > 800) return; // a scroll, not a swipe
    onNavigate(dx < 0 ? nextId : prevId);
  };

  if (!shown) return <aside className="inspector" aria-hidden="true" />;

  const band = BANDS[shown.band] || { color: '#FFB3DF', label: { no: 'Blogg', en: 'Blog' } };
  const list = items || archiveItems; // follows the visitor's own order along the spiral
  const N = list.length;
  const index = list.findIndex((i) => i.id === shown.id);
  const prev = list[mod(index - 1, N)];
  const next = list[mod(index + 1, N)];

  return (
    <aside
      className={`inspector ${open ? 'is-open' : ''}`}
      aria-hidden={!open}
      aria-label={tx(shown.title, lang)}
      style={{ '--band': band.color }}
      onTouchStart={onTouchStart}
      onTouchEnd={(e) => prev && next && onTouchEnd(e, prev.id, next.id)}
      {...(!open ? { inert: '' } : {})}
    >
      <div className="inspector__bar">
        <span className="inspector__index mono">
          {String(index + 1).padStart(3, '0')} / {String(N).padStart(3, '0')}
        </span>
        <button type="button" className="inspector__close" onClick={onClose} aria-label={t('close', lang)}>
          ×
        </button>
      </div>

      <div className="inspector__scroll" ref={scrollRef}>
        <figure className="inspector__media">
          <div className="inspector__media-frame">
          {shown.link && !shown.sound ? ( /* a film with sound plays here; its source opens only from «Åpne kilden» */
            <a href={shown.link} target="_blank" rel="noopener noreferrer" className="inspector__media-link" title={lang === 'no' ? 'Åpne kilden' : 'Open the source'}>
              <AssetView key={shown.id} item={shown} lang={lang} variant="full" />
            </a>
          ) : (
            <AssetView key={shown.id} item={shown} lang={lang} variant="full" />
          )}
          <CornerStar item={shown} lang={lang} />
          </div>
        </figure>

        <div className="inspector__body">
          <p className="kicker mono" style={{ color: band.color }}>
            ◆ {shown.chapter ? `${shown.chapter.roman}. ${tx(shown.chapter.title, lang)}${shown.isChapter ? '' : ` — ${shown.sub.key} ${tx(shown.sub.title, lang)}`}` : tx(band.label, lang)}
          </p>
          {!shown.untitled && <h2 className="inspector__title">{tx(shown.title, lang)}</h2>}

          {/* the description first, above the facts */}
          {shown.description && (
            <>
              <h3 className="section-label">{shown.isWord || shown.isTerm ? (lang === 'no' ? 'Definisjon' : 'Definition') : shown.isChapter ? (lang === 'no' ? 'Om kapittelet' : 'About the chapter') : t('description', lang)}</h3>
              {tx(shown.description, lang)
                .split(/\n\s*\n/)
                .map((para, i) => (
                  <p key={i} className={`inspector__desc ${shown.isWord || shown.isTerm ? 'inspector__desc--def' : ''}`}>{para}</p>
                ))}
            </>
          )}

          {shown.link && (
            <a className="btn inspector__source" href={shown.link} target="_blank" rel="noopener noreferrer">
              {lang === 'no' ? 'Åpne kilden' : 'Open the source'}: {shown.link.replace(/^https?:\/\/(www\.)?/, '').split('/')[0]} ↗
            </a>
          )}

          {shown.credit && (
            <p className="inspector__credit mono">
              {lang === 'no' ? 'Kilde' : 'Source'}: <RichCredit text={shown.credit} />
            </p>
          )}

          {(shown.isWord || shown.isTerm) && (
            <p className="inspector__word mono">
              {shown.pos ? `${tx(shown.pos, lang)} · ` : ''}
              {lang === 'no' ? `engelsk: ${shown.word.en}` : `Norwegian: ${shown.word.no}`}
            </p>
          )}
          <dl className="meta mono">
            <div>
              <dt>{t('type', lang)}</dt>
              <dd>{shown.isWord ? (lang === 'no' ? 'Ord i ordboken' : 'Dictionary word') : shown.isChapter ? (lang === 'no' ? 'Kapittel' : 'Chapter') : tx(TYPE_LABELS[shown.type], lang)}</dd>
            </div>
            {shown.chapter && !shown.isChapter && (
              <div>
                <dt>{lang === 'no' ? 'Kapittel' : 'Chapter'}</dt>
                <dd>{shown.chapter.roman}. {tx(shown.chapter.title, lang)} / {shown.sub.key} {tx(shown.sub.title, lang)}</dd>
              </div>
            )}
            <div>
              <dt>{t('band', lang)}</dt>
              <dd>
                <span className="legend__swatch" style={{ background: band.color }} /> {tx(band.label, lang)}
              </dd>
            </div>
            {shown.year && (
              <div>
                <dt>{t('year', lang)}</dt>
                <dd>{shown.year}</dd>
              </div>
            )}
            {shown.place && (
              <div>
                <dt>{t('place', lang)}</dt>
                <dd>{shown.place}</dd>
              </div>
            )}
          </dl>

          {shown.coords && <PlaceLink key={`place-${shown.id}`} coords={shown.coords} place={shown.place} lang={lang} />}


          <nav className="inspector__nav">
            <button type="button" className="btn" onClick={() => onNavigate(prev.id)}>
              {t('previous', lang)}
            </button>
            <button type="button" className="btn" onClick={() => onNavigate(next.id)}>
              {t('next', lang)}
            </button>
          </nav>

          <StarStatus key={shown.id} item={shown} lang={lang} />
        </div>
      </div>
    </aside>
  );
}
