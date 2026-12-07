import { tx } from '../i18n.js';
import { markArt } from '../lib/artCheck.js';
import { FilmVideo, FilmControls, FilmSeek } from './Film.jsx';

/**
 * Renders one archive item — an <img> for image/screenshot/gif, or a
 * typographic card for text fragments.
 *   variant 'thumb' → on the spiral, constrained to `size` px
 *   variant 'full'  → in the inspector, 100% of the sidebar width
 */
export default function AssetView({ item, lang, variant = 'thumb', size }) {
  if (item.isChapter) {
    const style = variant === 'thumb' ? { width: size, height: size, fontSize: Math.max(4, size * 0.12) } : undefined;
    return (
      <div className={`asset-text asset-text--${variant} asset-text--chapter`} style={style}>
        <span className="asset-chapter__num mono">{item.chapter.roman}</span>
        <span className="asset-chapter__title">{tx(item.text, lang)}</span>
      </div>
    );
  }
  if ((item.isWord || item.isTerm) && item.starFrom === 'dict') {
    // starred on the dictionary page: shown as a dictionary entry
    const style = {
      ...(variant === 'thumb' ? { width: size, height: size, fontSize: Math.max(4, size * 0.075) } : {}),
      ...(item.starAccent ? { '--accent': item.starAccent } : {}), // the same colour as the entry had on the dictionary page
    };
    const word = tx(item.word, lang) || tx(item.text, lang) || tx(item.title, lang);
    return (
      <div className={`asset-dictcard asset-dictcard--${variant}`} style={style}>
        <span className="asset-dictcard__word">{word}</span>
        {item.pos && <span className="asset-dictcard__pos mono">{tx(item.pos, lang)}</span>}
        {item.description && <span className="asset-dictcard__def">{tx(item.description, lang)}</span>}
      </div>
    );
  }
  if (item.isWord) {
    // the whole word is always visible: long words get a smaller size instead of being cut off
    const chars = (tx(item.text, lang) || '').length || 1;
    const style = variant === 'thumb' ? { fontSize: Math.max(4, Math.min(size * 0.16, (size * 1.6) / (chars * 0.52))), maxWidth: 'none' } : undefined;
    return (
      <div className={`asset-text asset-text--${variant} asset-text--word band-${item.band}`} style={style}>
        <span className="asset-text__body">{tx(item.text, lang)}</span>
      </div>
    );
  }
  if (item.type === 'text') {
    // in the star system the whole text is shown, every word: the type is set so the text just fills its square
    const whole = variant === 'thumb' && Boolean(item.starFrom);
    const raw = tx(item.text, lang) || '';
    const chars = raw.length + (raw.match(/\n/g) || []).length * 45 || 1; // each line break takes about a line's worth of room
    const k = whole ? Math.min(0.07, Math.sqrt(0.95 / chars)) : 0.07;
    const style =
      variant === 'thumb'
        ? whole
          ? { width: 'fit-content', maxWidth: size, fontSize: Math.max(3, size * k) } // the box is only as big as its text
          : { width: 'fit-content', maxWidth: size, maxHeight: size, fontSize: Math.max(4, size * 0.07) }
        : undefined;
    return (
      <div className={`asset-text asset-text--${variant} band-${item.band} ${whole ? 'asset-text--whole' : ''}`} style={style}>
        <span className="asset-text__mark" aria-hidden="true">“</span>
        <span className="asset-text__body">{tx(item.text, lang)}</span>
      </div>
    );
  }

  // SVGs exported without width/height have no natural size, so give them one
  const isSvg = /\.svg(\?|#|$)/i.test(item.src || '');
  const style =
    variant === 'thumb'
      ? isSvg
        ? { width: size, height: 'auto', maxHeight: size, objectFit: 'contain' }
        : { maxWidth: size, maxHeight: size }
      : isSvg
        ? { width: '100%', height: 'auto' }
        : undefined;
  if (item.type === 'pdf') {
    // a PDF: its first page as a picture (made with the other previews), or a plain card; clicking opens the PDF
    return (
      <span className={`asset-pdf asset-pdf--${variant}`} style={variant === 'thumb' ? { width: size, height: size } : undefined}>
        {item.thumb ? (
          <img className={`asset-media asset-media--${variant}`} src={item.thumb} alt={tx(item.alt ?? item.title, lang)} draggable={false} decoding="async" loading="lazy" />
        ) : (
          <span className="pdf-card">PDF</span>
        )}
        <span className="pdf-badge mono">PDF ↗</span>
      </span>
    );
  }
  if (item.type === 'video' && item.sound) {
    // a film with sound: a silent copy of the site-wide player, with ▶ and sound buttons in the sidebar
    const cls = `asset-media asset-media--${variant} band-${item.band}`;
    if (variant !== 'full') return <FilmVideo item={item} className={cls} style={style} variant={variant} />;
    return (
      <div className="film-full">
        <FilmVideo item={item} className={cls} style={style} variant={variant} />
        <div className="film-full__bar">
          <FilmControls item={item} lang={lang} className="film-ctrl--full" />
          <FilmSeek item={item} className="film-seek--full" />
        </div>
      </div>
    );
  }
  if (item.type === 'video') {
    return (
      <video
        className={`asset-media asset-media--${variant} band-${item.band}`}
        src={item.src}
        style={style}
        autoPlay
        muted
        loop
        playsInline
        controls={variant === 'full'}
        preload={variant === 'full' ? 'auto' : 'metadata'}
        draggable={false}
      />
    );
  }
  return (
    <img
      className={`asset-media asset-media--${variant} band-${item.band}`}
      onLoad={markArt} // dark drawings turn light in dark mode; photos keep their colours
      src={variant === 'full' ? item.src : item.thumb || item.src}
      data-full={variant === 'full' ? undefined : item.src}
      alt={tx(item.alt ?? item.title, lang)}
      style={style}
      draggable={false}
      decoding="async"
      loading="lazy"
    />
  );
}
