import { useEffect } from 'react';
import { dictionary as c } from '../data/siteContent.js';
import { dictionaryWords } from '../data/loadContent.js';
import { tx, locale } from '../i18n.js';
import SubPage from '../components/SubPage.jsx';
import { StarToggle } from '../components/StarIcon.jsx';
import { useStars } from '../lib/hooks.js';

const ACCENTS = ['#FF69C4']; // the dictionary in the strong pink only

/** Words come from the  ordbok/  folder in content/spiral (one .txt per word). Falls back to siteContent.js. */
function useEntries() {
  if (dictionaryWords.length) {
    return dictionaryWords.map((w) => ({
      id: w.id,
      word: w.word,
      shown: w.word || w.text, // {no, en}: the word follows the chosen language
      link: w.link,
      pos: w.pos,
      pron: w.pron,
      definition: w.description,
      chapter: w.chapter,
      sub: w.sub,
    }));
  }
  return c.entries.map((e) => ({ ...e, id: null, shown: null }));
}

export default function Dictionary({ lang, selectedId = null, onBackground = null }) {
  const stars = useStars();
  const other = lang === 'no' ? 'en' : 'no';
  const label = (e) => tx(e.shown || e.word, lang);
  const entries = [...useEntries()].sort((x, y) => label(x).localeCompare(label(y), locale(lang)));
  const letters = [...new Set(entries.map((e) => label(e)[0].toUpperCase()))];
  const firstOf = (letter) => entries.findIndex((e) => label(e)[0].toUpperCase() === letter);

  // with a word open in the side panel, a click anywhere else on the page (background, margins, text) closes it
  useEffect(() => {
    if (!onBackground) return undefined;
    const onDown = (ev) => {
      if (ev.button !== 0 || ev.target.closest('a, button, input, textarea, select, label, .inspector, .footer, .theme-btns, .copyright')) return;
      onBackground();
    };
    document.addEventListener('click', onDown);
    return () => document.removeEventListener('click', onDown);
  }, [onBackground]);

  const jump = (letter) => {
    document.getElementById(`dict-${letter}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <SubPage content={c} lang={lang} wide className="subpage--dict">
      {/* a click on the page beside the words closes the enlarged word again */}
      <div className="dict-page">
      {c.intro && <p className="lede">{tx(c.intro, lang)}</p>}

      <nav className="letter-index mono" aria-label="A–Ø">
        {letters.map((l) => (
          <button key={l} type="button" onClick={() => jump(l)}>
            {l}
          </button>
        ))}
      </nav>

      <div className="dict">
        {entries.map((e, i) => {
          const letter = label(e)[0].toUpperCase();
          const translated = e.word?.[other];
          return (
            <article
              key={e.id || e.word.en}
              id={firstOf(letter) === i ? `dict-${letter}` : undefined}
              className={`dict-entry ${e.id && e.id === selectedId ? 'is-open' : ''}`}
              style={{ '--accent': ACCENTS[i % ACCENTS.length] }}
            >
              <span className="dict-entry__num mono">{String(i + 1).padStart(2, '0')}</span>
              {e.id && (
                <StarToggle on={stars.has(e.id)} onToggle={() => stars.toggle(e.id, `dict|${ACCENTS[i % ACCENTS.length]}`)} lang={lang} className="star-toggle--dict" />
              )}
              <h2 className="dict-entry__word">
                {e.id ? <a href={`#/dictionary/${encodeURIComponent(e.id)}`}>{label(e)}</a> : label(e)}
              </h2>
              <p className="dict-entry__pos mono">
                {e.pos ? tx(e.pos, lang) : ''}
                {e.pron ? ` · /${e.pron}/` : ''}
                {e.chapter ? ` · ${e.chapter.roman}. ${tx(e.chapter.title, lang)}` : ''}
              </p>
              {e.definition && <p className="dict-entry__def">{tx(e.definition, lang)}</p>}
              {e.example && <p className="dict-entry__ex">“{tx(e.example, lang)}”</p>}
              {e.link && (
                <p className="dict-entry__link mono">
                  <a href={e.link} target="_blank" rel="noopener noreferrer">
                    {lang === 'no' ? 'Kilde' : 'Source'}: {e.link.replace(/^https?:\/\/(www\.)?/, '').split('/')[0]} ↗
                  </a>
                </p>
              )}
              {translated && translated !== label(e) && (
                <p className="dict-entry__alt mono">
                  {other.toUpperCase()}: {translated}
                </p>
              )}
            </article>
          );
        })}
      </div>
      </div>
    </SubPage>
  );
}
