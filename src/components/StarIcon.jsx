import starSrc from '../assets/stjerne.png';

/** Nova's own decayed star (content/landing/decayed star.png), used everywhere a star is shown. */
export const STAR_SRC = starSrc;

export default function StarIcon({ size = 18, off = false, className = '', title }) {
  return (
    <img
      src={starSrc}
      alt={title || ''}
      aria-hidden={title ? undefined : 'true'}
      className={`star-icon ${off ? 'star-icon--off' : ''} ${className}`}
      width={size}
      height={size}
      draggable="false"
    />
  );
}

/** A small toggle used on the blog and memorabilia pages. */
export function StarToggle({ on, onToggle, lang, className = '' }) {
  return (
    <button
      type="button"
      className={`star-toggle ${on ? 'is-on' : ''} ${className}`}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); onToggle(); }}
      aria-pressed={on}
      title={on ? (lang === 'no' ? 'Fjern stjernen' : 'Remove the star') : lang === 'no' ? 'Gi en stjerne' : 'Give a star'}
    >
      <StarIcon size={22} off={!on} />
    </button>
  );
}
