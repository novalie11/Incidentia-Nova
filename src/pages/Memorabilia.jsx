import SourceLine from '../components/SourceLine.jsx';
import { memorabilia as c } from '../data/siteContent.js';
import { BANDS } from '../data/archiveItems.js';
import { memorabiliaItems } from '../data/loadContent.js';
import { tx } from '../i18n.js';
import SubPage from '../components/SubPage.jsx';
import PlaceLink from '../components/PlaceLink.jsx';

const ACCENTS = ['#FF69C4', '#00FF00', '#0011FF', '#000000', '#FF8DE4'];

/** Images and texts come from content/memorabilia/ (one file per element, optional .txt beside an image). */
export default function Memorabilia({ lang }) {
  return (
    <SubPage content={c} lang={lang} wide>
      {memorabiliaItems.length ? (
        <div className="gratitude">
          {memorabiliaItems.map((e, i) => {
            const style = { '--accent': ACCENTS[i % ACCENTS.length] };
            if (e.kind === 'text') {
              return (
                <blockquote key={e.id} className="gratitude__text" style={style}>
                  {e.title && <span className="gratitude__title mono">{tx(e.title, lang)}</span>}
                  {tx(e.text, lang)}
                  <SourceLine year={e.year} credit={e.credit} link={e.link} lang={lang} />
                </blockquote>
              );
            }
            return (
              <figure key={e.id} className="gratitude__item" style={style}>
                {e.kind === 'video' ? (
                  <video src={e.src} muted loop autoPlay playsInline />
                ) : (
                  <img src={e.thumb || e.src} alt={e.title ? tx(e.title, lang) : ''} loading="lazy" decoding="async" width={e.size?.[0]} height={e.size?.[1]} style={e.size ? { aspectRatio: `${e.size[0]} / ${e.size[1]}` } : undefined} />
                )}
                {(e.title || e.text || e.coords || e.year || e.credit || e.link) && (
                  <figcaption>
                    {e.title && <span className="mono">{tx(e.title, lang)}</span>}
                    {e.text && <span>{tx(e.text, lang)}</span>}
                    {e.coords && <PlaceLink coords={e.coords} place={e.place} lang={lang} compact />}
                    <SourceLine year={e.year} credit={e.credit} link={e.link} lang={lang} />
                  </figcaption>
                )}
              </figure>
            );
          })}
        </div>
      ) : (
        <div className="memo-grid">
          {c.entries.map((e) => (
            <article key={e.id} className="memo" style={{ '--accent': BANDS[e.band]?.color ?? '#000000' }}>
              <img className="memo__img" src={e.image} alt={tx(e.relation, lang)} />
              <div className="memo__body">
                <p className="kicker mono">{tx(e.relation, lang)}</p>
                <h2 className="memo__name">{e.name}</h2>
                <p className="memo__years mono">
                  {e.years} · {e.place}
                </p>
                <p className="memo__keepsake">
                  <span className="mono">◆ </span>
                  {tx(e.keepsake, lang)}
                </p>
                <p className="memo__memory">{tx(e.memory, lang)}</p>
              </div>
            </article>
          ))}
        </div>
      )}
    </SubPage>
  );
}
