import { tx } from '../i18n.js';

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
  if (item.isWord) {
    const style = variant === 'thumb' ? { fontSize: Math.max(4, size * 0.16), maxWidth: size * 1.6 } : undefined;
    return (
      <div className={`asset-text asset-text--${variant} asset-text--word band-${item.band}`} style={style}>
        <span className="asset-text__body">{tx(item.text, lang)}</span>
      </div>
    );
  }
  if (item.type === 'text') {
    const style =
      variant === 'thumb'
        ? { width: size, maxHeight: size, fontSize: Math.max(4, size * 0.07) }
        : undefined;
    return (
      <div className={`asset-text asset-text--${variant} band-${item.band}`} style={style}>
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
      src={variant === 'full' ? item.src : item.thumb || item.src}
      alt={tx(item.alt ?? item.title, lang)}
      style={style}
      draggable={false}
      decoding="async"
      loading="lazy"
    />
  );
}
