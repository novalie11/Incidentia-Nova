import { t } from '../i18n.js';
import LangToggle from './LangToggle.jsx';
import StarIcon from './StarIcon.jsx';

const LINKS = [
  ['spiral', '/spiral'],
  ['information', '/information'],
  ['dictionary', '/dictionary'],
  ['memorabilia', '/memorabilia'],
  ['blog', '/blog'],
  ['stars', '/stars'],
];

/** Persistent bottom menu. */
export default function Footer({ current, lang, setLang }) {
  return (
    <footer className="footer">
      <nav className="footer__nav" aria-label="INCIDENTIA NOVA">
        {LINKS.map(([key, path]) => (
          <a
            key={key}
            href={`#${path}`}
            className={`footer__link ${key === 'spiral' ? 'footer__link--spiral' : ''} ${current === key ? 'is-active' : ''}`}
            aria-current={current === key ? 'page' : undefined}
          >
            {t(key, lang)}
            {key === 'stars' && <> <StarIcon /></>}
          </a>
        ))}
      </nav>
      <LangToggle lang={lang} setLang={setLang} />
    </footer>
  );
}
