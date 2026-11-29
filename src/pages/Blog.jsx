import SourceLine from '../components/SourceLine.jsx';
import { blog as c } from '../data/siteContent.js';
import { BANDS } from '../data/archiveItems.js';
import { blogItems } from '../data/loadContent.js';
import { tx, locale } from '../i18n.js';
import SubPage from '../components/SubPage.jsx';
import PlaceLink from '../components/PlaceLink.jsx';
import { StarToggle } from '../components/StarIcon.jsx';
import { useStars } from '../lib/hooks.js';

const ACCENTS = ['#FF00B3', '#00FF00', '#0013FF', '#000000', '#FF0000'];

const fmt = (iso, lang) => {
  try {
    return new Intl.DateTimeFormat(locale(lang), { dateStyle: 'long' }).format(new Date(`${iso}T12:00:00`));
  } catch {
    return iso;
  }
};

/** Posts come from content/blog/ (images, blog texts and dream reports). Falls back to siteContent.js. */
function FolderPosts({ lang }) {
  const stars = useStars();
  const star = (p) => <StarToggle on={stars.has(`blogg-${p.id}`)} onToggle={() => stars.toggle(`blogg-${p.id}`)} lang={lang} />;
  return (
    <div className="blog-grid">
      {blogItems.map((p, i) => {
        const style = { '--accent': ACCENTS[i % ACCENTS.length] };
        if (p.kind === 'image' || p.kind === 'video') {
          return (
            <figure key={p.id} className="post post--image" style={style}>
              {star(p)}
              {p.kind === 'video' ? (
                <video src={p.src} muted loop autoPlay playsInline />
              ) : (
                <img src={p.thumb || p.src} alt={p.title ? tx(p.title, lang) : ''} loading="lazy" decoding="async" />
              )}
              {(p.title || p.text || p.coords || p.year || p.credit || p.link) && (
                <figcaption>
                  {p.title && <span className="mono">{tx(p.title, lang)}</span>}
                  {p.text && tx(p.text, lang)}
                  {p.coords && <PlaceLink coords={p.coords} place={p.place} lang={lang} compact />}
                  <SourceLine year={p.year} credit={p.credit} link={p.link} lang={lang} />
                </figcaption>
              )}
            </figure>
          );
        }
        if (p.kind === 'dream' || p.title) {
          return (
            <article key={p.id} className={`post post--diary ${p.kind === 'dream' ? 'post--dream' : ''}`} style={style}>
              {star(p)}
              {p.title && <span className="mono post__label">{tx(p.title, lang)}</span>}
              <p>{p.text ? tx(p.text, lang) : ''}</p>
              <SourceLine year={p.year} credit={p.credit} link={p.link} lang={lang} />
            </article>
          );
        }
        return (
          <blockquote key={p.id} className="post post--fragment" style={style}>
            {star(p)}
            {p.text ? tx(p.text, lang) : ''}
            <SourceLine year={p.year} credit={p.credit} link={p.link} lang={lang} />
          </blockquote>
        );
      })}
    </div>
  );
}

export default function Blog({ lang }) {
  if (blogItems.length) {
    return (
      <SubPage content={c} lang={lang} wide>
        <FolderPosts lang={lang} />
      </SubPage>
    );
  }
  return (
    <SubPage content={c} lang={lang} wide>
      <div className="blog-grid">
        {c.posts.map((p, i) => {
          const style = { '--accent': BANDS[p.band]?.color ?? '#000000' };
          if (p.kind === 'image') {
            return (
              <figure key={i} className="post post--image" style={style}>
                <img src={p.thumb || p.src} alt={tx(p.caption, lang)} loading="lazy" />
                <figcaption>
                  <span className="mono">{fmt(p.date, lang)}</span>
                  {tx(p.caption, lang)}
                </figcaption>
              </figure>
            );
          }
          if (p.kind === 'diary') {
            return (
              <article key={i} className="post post--diary" style={style}>
                <time className="mono" dateTime={p.date}>
                  {fmt(p.date, lang)}
                </time>
                <h2>{tx(p.title, lang)}</h2>
                <p>{tx(p.body, lang)}</p>
              </article>
            );
          }
          return (
            <blockquote key={i} className="post post--fragment" style={style}>
              {tx(p.text, lang)}
            </blockquote>
          );
        })}
      </div>
    </SubPage>
  );
}
