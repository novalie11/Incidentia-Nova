import { information as c } from '../data/siteContent.js';
import { chapters } from '../data/loadContent.js';
import ContactForm from '../components/ContactForm.jsx';
import DictText, { useDictSplit } from '../components/DictLinks.jsx';
import { useState } from 'react';
import nancyGif1 from '../../content/blog/Gif 1.gif?url';
import nancyGif2 from '../../content/blog/Gif 2.gif?url';
import novaDrewLogo from '../../content/spiral/05 rød - Design/nova drew.png?url';
import { archiveItems, BANDS } from '../data/archiveItems.js';

/** What each colour on the spiral stands for (keyed by the colour of its folder in content/spiral). */
const BAND_TEXT = {
  pink: { no: 'Fotografier av forfall og spor i byen – Decay Decor.', en: 'Photographs of decay and traces in the city – Decay Decor.' },
  green: { no: 'Tid og rom i hverdagen: kvante, stjerner og stein.', en: 'Time and space in everyday life: quantum, stars and stone.' },
  black: { no: 'Tekster og referanser som bærer prosjektet.', en: 'Texts and references that carry the project.' },
  blue: { no: 'Ord og begreper fra den nystalgiske ordboken.', en: 'Words and terms from the newstalgic dictionary.' },
  red: { no: 'Eget design: logoer, skisser og grafikk.', en: 'Own design: logos, sketches and graphics.' },
};
import { tx } from '../i18n.js';
import SubPage from '../components/SubPage.jsx';

/* the colophon's colours: the colours the elements carry (their frames and bands), plus the paper */
const SWATCHES = [
  ['Visuelt bevis / Visual evidence', '#FF69C4'],
  ['Hverdagslig romtid / Everyday space-time', '#00FF00'],
  ['Tekstlig bevis / Textual evidence', '#000000'],
  ['Ordboken / The dictionary', '#0011FF'],
  ['Design', '#FF8DE4'],
  ['Blogg / Blog', '#FFB3DF'],
  ['Papir / Paper', '#FFFFFF'],
];

export default function Information({ lang }) {
  const [bigGif, setBigGif] = useState(null);
  // the about text's paragraphs, with each dictionary word linked once on the page
  const paras = c.about.filter((p) => !p.kind);
  const split = useDictSplit(paras.map((p) => tx(p, lang)), lang);
  return (
    <SubPage className="subpage--info" content={c} lang={lang} titleLogo={novaDrewLogo}>
      <div className="info-grid">
        <section className="info-about">
          {c.about.map((p, i) => {
            if (p.kind === 'heading') return <h2 key={i} className="section-label info-about__heading">{tx(p, lang)}</h2>;
            if (p.kind === 'quote') return <blockquote key={i} className="info-about__quote">{tx(p, lang)}</blockquote>;
            if (p.kind === 'note') return <p key={i} className="info-about__note">{tx(p, lang)}</p>;
            if (p.kind === 'pictures') {
              return (
                <div key={i} className="info-about__pictures">
                  {[nancyGif1, nancyGif2].map((g) => (
                    <figure key={g}>
                      <button type="button" className="info-about__gif" onClick={() => setBigGif(g)} aria-label={lang === 'no' ? 'Vis større' : 'Show larger'}>
                        <img src={g} alt="" loading="lazy" />
                      </button>
                    </figure>
                  ))}
                  <p className="info-about__credit">{lang === 'no' ? 'Kilde' : 'Source'}: Nancy Drew (2007), {lang === 'no' ? 'regi' : 'directed by'} Andrew Fleming</p>
                </div>
              );
            }
            return <p key={i}><DictText pieces={split[paras.indexOf(p)]} lang={lang} /></p>;
          })}

        </section>

        <aside className="info-side">
          <div className="panel">
            <h2 className="section-label">{tx(c.contact.title, lang)}</h2>
            <dl className="meta mono">
              {c.contact.lines.map((line, i) => (
                <div key={i}>
                  <dt>{tx(line.label, lang)}</dt>
                  <dd>
                    {line.href ? (
                      <a href={line.href} target="_blank" rel="noopener noreferrer">{line.value} ↗</a>
                    ) : /@/.test(line.value) && line.value.includes('.') && !line.value.startsWith('@') ? (
                      <a href={`mailto:${line.value}`}>{line.value}</a>
                    ) : line.value.startsWith('@') ? (
                      <a href={`https://www.instagram.com/${line.value.slice(1)}/`} target="_blank" rel="noopener noreferrer">{line.value}</a>
                    ) : (
                      line.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
            <ContactForm lang={lang} />
          </div>

          <div className="panel">
            <h2 className="section-label">{tx(c.colophon.title, lang)}</h2>
            <p className="colophon-text">{tx(c.colophon.text, lang)}</p>
            <ul className="swatches">
              {SWATCHES.map(([name, hex]) => (
                <li key={hex}>
                  <span className="swatch" style={{ background: hex }} />
                  <span className="mono">
                    {name}
                    <br />
                    {hex}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
      <div className="info-small-wrap">
      <div className="info-small">
      <div className="info-small__col info-small__col--chapters">
      {chapters.length > 0 && (
        <>
          <h2 className="section-label">{lang === 'no' ? `${chapters.length} kapitler` : `${chapters.length} chapters`}</h2>
          <ol className="chapters">
            {chapters.map((ch) => (
              <li key={ch.num} className="chapter">
                <a className="chapter__title" href={`#/spiral/kapittel-${ch.num}`}>
                  <span className="mono">{ch.roman}.</span> {tx(ch.title, lang)}
                </a>
                {ch.intro && <p className="chapter__intro">{tx(ch.intro, lang)}</p>}
                {ch.subs.length > 1 && (
                  <p className="chapter__subs mono">
                    {ch.subs.map((s) => `${s.key} ${tx(s.title, lang)}`).join('  ·  ')}
                  </p>
                )}
              </li>
            ))}
          </ol>
        </>
      )}

      </div>
      <div className="info-small__col">
      <h2 className="section-label">{lang === 'no' ? 'Fargene i spiralen' : 'The colours of the spiral'}</h2>
      <ul className="bands">
        {Object.entries(BANDS)
          .filter(([key]) => key !== 'kapittel')
          .map(([key, b]) => {
            const n = archiveItems.filter((i) => i.band === key && !i.isChapter).length;
            if (!n) return null;
            return (
              <li key={key} className="band-key">
                <span className="band-key__swatch" style={{ background: b.color }} aria-hidden="true" />
                <span className="band-key__body">
                  <span className="band-key__label">{tx(b.label, lang)}</span>
                  <span className="band-key__meta mono">
                    {b.color} · {n} {lang === 'no' ? 'elementer' : 'elements'}
                  </span>
                  {BAND_TEXT[key] && <span className="band-key__text">{tx(BAND_TEXT[key], lang)}</span>}
                </span>
              </li>
            );
          })}
        <li className="band-key">
          <span className="band-key__swatch" style={{ background: '#000000' }} aria-hidden="true" />
          <span className="band-key__body">
            <span className="band-key__label">{lang === 'no' ? 'Kapittelkort' : 'Chapter cards'}</span>
            <span className="band-key__text">
              {lang === 'no' ? 'De svarte kortene åpner hvert av de åtte kapitlene.' : 'The black cards open each of the eight chapters.'}
            </span>
          </span>
        </li>
      </ul>

      </div>
      <div className="info-small__col">
      <h2 className="section-label">{tx(c.howTo.title, lang)}</h2>
      <ol className="numbered">
        {c.howTo.items.map((item, i) => (
          <li key={i}>{tx(item, lang)}</li>
        ))}
      </ol>
      </div>
      </div>
      </div>
      {bigGif && (
        <div className="gif-big" role="dialog" aria-modal="true" onClick={() => setBigGif(null)}>
          <button type="button" className="lightbox__close" onClick={() => setBigGif(null)} aria-label={lang === 'no' ? 'Lukk' : 'Close'}>×</button>
          <img src={bigGif} alt="" />
        </div>
      )}
    </SubPage>
  );
}
