import { t } from '../i18n.js';
import LangToggle from './LangToggle.jsx';
import StarIcon from './StarIcon.jsx';
import keyhole from '../../content/_thumbs/spiral/05 rød - Design/vectors-67.webp?url'; // the keyhole: the button for the information page

// left: the spiral, the dictionary and the star system; right: information and the blog (beside NO / EN)
const LEFT = [
  ['spiral', '/spiral'],
  ['dictionary', '/dictionary'],
  ['stars', '/stars'],
];
const RIGHT = [
  ['information', '/information'],
  ['blog', '/blog'],
];

/** Persistent bottom menu. */
export default function Footer({ current, lang, setLang, starCount = 0 }) {
  const link = ([key, path]) => (
    <a
      key={key}
      href={`#${path}`}
      className={`footer__link ${key === 'spiral' ? 'footer__link--spiral' : ''} ${current === key ? 'is-active' : ''}`}
      aria-current={current === key ? 'page' : undefined}
      aria-label={key === 'information' || key === 'dictionary' ? t(key, lang) : undefined}
      title={key === 'information' ? t(key, lang) : undefined}
    >
      {key === 'information' ? <img className="footer__keyhole" src={keyhole} data-art="" alt="" aria-hidden="true" />
        : key === 'dictionary' ? <><span className="footer__long">{t(key, lang)}</span><span className="footer__short" aria-hidden="true">{lang === 'no' ? 'Ordbok' : 'Dictionary'}</span></>
        : t(key, lang)}
      {key === 'stars' && <> <StarIcon />{starCount > 0 && <span className="footer__count">({starCount})</span>}</>}
    </a>
  );
  return (
    <>
    {/* the copyright line: fixed just above the footer, on the left, on every page */}
    <p className="copyright">{lang === 'no'
      ? '© 2026 Nova Lie. Alle rettigheter forbeholdt, alle sammentreff tilfeldige.'
      : '© 2026 Nova Lie. All rights reserved, all coincidences accidental.'}</p>
    <footer className="footer">
      <nav className="footer__nav" aria-label="INCIDENTIA NOVA">
        {LEFT.map(link)}
      </nav>
      <div className="footer__right">
        <nav className="footer__nav footer__nav--right" aria-label="INCIDENTIA NOVA">
          {RIGHT.map(link)}
        </nav>
        <LangToggle lang={lang} setLang={setLang} />
      </div>
    </footer>
    </>
  );
}

