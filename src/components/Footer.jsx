import { t } from '../i18n.js';
import LangToggle from './LangToggle.jsx';
import { useTheme } from '../lib/hooks.js';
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
      aria-label={key === 'information' ? t(key, lang) : undefined}
      title={key === 'information' ? t(key, lang) : undefined}
    >
      {key === 'information' ? <img className="footer__keyhole" src={keyhole} data-art="" alt="" aria-hidden="true" />
        : key === 'dictionary' ? <><span className="footer__long">{t(key, lang)}</span><span className="footer__short" aria-hidden="true">{lang === 'no' ? 'Ordbok' : 'Dictionary'}</span></>
        : t(key, lang)}
      {key === 'stars' && <> <StarIcon />{starCount > 0 && <span className="footer__count">({starCount})</span>}</>}
    </a>
  );
  return (
    <footer className="footer">
      <nav className="footer__nav" aria-label="INCIDENTIA NOVA">
        {LEFT.map(link)}
      </nav>
      <div className="footer__right">
        <nav className="footer__nav footer__nav--right" aria-label="INCIDENTIA NOVA">
          {RIGHT.map(link)}
        </nav>
        <ThemeToggle lang={lang} />
        <LangToggle lang={lang} setLang={setLang} />
      </div>
    </footer>
  );
}

/** Light / dark: a moon in the light, a sun in the dark. */
function ThemeToggle({ lang }) {
  const [dark, setDark] = useTheme();
  const label = dark ? (lang === 'no' ? 'Lys modus' : 'Light mode') : lang === 'no' ? 'Mørk modus' : 'Dark mode';
  return (
    <button type="button" className="footer__link footer__theme" onClick={() => setDark(!dark)} aria-pressed={dark} aria-label={label} title={label}>
      <span aria-hidden="true">{dark ? '☀︎' : '☾'}</span>
    </button>
  );
}
