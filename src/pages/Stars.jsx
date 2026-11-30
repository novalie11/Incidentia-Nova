import { useState } from 'react';
import { tx, locale } from '../i18n.js';
import { useStars } from '../lib/hooks.js';
import StarIcon from '../components/StarIcon.jsx';
import { exportSpiral } from '../lib/exportSpiral.js';

const c = {
  kicker: { no: '05 — Stjerner', en: '05 — Stars' },
  title: { no: 'Mitt stjernesystem', en: 'My Star System' },
  subtitle: {
    no: 'Blokkene du har gitt en stjerne, i din egen spiral. Dra dem for å endre rekkefølgen, gjør dem større eller mindre med + og −, og lagre spiralen din som bilde (JPG, eller PNG uten bakgrunn).',
    en: 'The blocks you have given a star, in a spiral of your own. Drag them to change the order, make them bigger or smaller with + and −, and save your spiral as an image (JPG, or PNG without background).',
  },
};

const L = {
  empty: {
    no: 'Du har ingen stjerner ennå. Åpne et element på spiralen og trykk «Gi en stjerne». Du kan også gi stjerner til innlegg i bloggen.',
    en: 'You have no stars yet. Open an element on the spiral and press «Give a star». You can also star posts on the blog.',
  },
  jpg: { no: 'Last ned bilde (JPG)', en: 'Download image (JPG)' },
  png: { no: 'Last ned PNG uten bakgrunn', en: 'Download PNG without background' },
  clear: { no: 'Fjern alle', en: 'Remove all' },
  remove: { no: 'Fjern stjerne', en: 'Remove star' },
  open: { no: 'Vis på spiralen', en: 'Show on the spiral' },
  back: { no: '← Tilbake til fortellingen', en: '← Back to the story' },
  making: { no: 'Lager bildet …', en: 'Making the image …' },
  jpgFail: {
    no: 'Bildet kunne ikke lages her (nettleseren stopper det når siden åpnes som en lokal fil). Prøv igjen når nettstedet ligger på nett.',
    en: 'The image could not be made here (the browser blocks it when the page is opened as a local file). Try again once the site is online.',
  },
  count: { no: (n) => `${n} ${n === 1 ? 'stjerne' : 'stjerner'}`, en: (n) => `${n} ${n === 1 ? 'star' : 'stars'}` },
};

/** Left column of the star spiral: what it is, how many, and the downloads. */
export function StarsPanel({ lang, items, compact, onClearSizes }) {
  const { clear } = useStars();
  const [status, setStatus] = useState(null);
  const stop = (e) => e.stopPropagation();

  const downloadImage = async (png) => {
    setStatus(png ? 'making-png' : 'making');
    try {
      const stage = document.querySelector('.spiral-stage[data-own-spiral="true"]');
      const blob = await exportSpiral(stage, { withBackground: !png, type: png ? 'image/png' : 'image/jpeg' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `${lang === 'no' ? 'mitt-stjernesystem' : 'my-star-system'}-incidentia-nova.${png ? 'png' : 'jpg'}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      setStatus(null);
    } catch {
      setStatus('fail');
    }
  };

  return (
    <nav className={compact ? 'story-bar stars-panel--compact' : 'story-nav stars-panel'} aria-label={tx(c.title, lang)} onPointerDown={stop}>
      <p className="story-nav__kicker mono">{tx(c.kicker, lang)}</p>
      <h2 className="stars-panel__title">{tx(c.title, lang)}</h2>
      {!compact && <p className="story-nav__intro stars-panel__intro">{tx(c.subtitle, lang)}</p>}
      <p className="mono stars-panel__count"><StarIcon /> {L.count[lang](items.length)}</p>
      {items.length === 0 ? (
        <p className="story-nav__intro stars-panel__intro">{tx(L.empty, lang)}</p>
      ) : (
        <div className="stars-panel__actions">
          <button type="button" className="btn btn--solid" onClick={() => downloadImage(false)} disabled={Boolean(status && status !== 'fail')}>
            {status === 'making' ? tx(L.making, lang) : tx(L.jpg, lang)}
          </button>
          <button type="button" className="btn" onClick={() => downloadImage(true)} disabled={Boolean(status && status !== 'fail')}>
            {status === 'making-png' ? tx(L.making, lang) : tx(L.png, lang)}
          </button>
          <button type="button" className="btn btn--small" onClick={() => { clear(); onClearSizes?.(); }}>{tx(L.clear, lang)}</button>
        </div>
      )}
      {status === 'fail' && <p className="stars__fail">{tx(L.jpgFail, lang)}</p>}
      <a className="story-nav__next mono" href="#/spiral">{tx(L.back, lang)}</a>
    </nav>
  );
}
