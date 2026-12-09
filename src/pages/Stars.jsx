import { useEffect, useRef, useState } from 'react';
import { tx, locale } from '../i18n.js';
import { useStars } from '../lib/hooks.js';
import StarIcon from '../components/StarIcon.jsx';
import { exportSpiral } from '../lib/exportSpiral.js';

const c = {
  kicker: { no: '04 — Stjerner', en: '04 — Stars' },
  title: { no: 'Mitt stjernesystem', en: 'My Star System' },
  subtitle: {
    no: 'Blokkene du har gitt en stjerne, i din egen spiral. Dra dem dit du vil ha dem: de fester seg langs spiralen, på streken eller over og under den. Gjør dem større eller mindre med + og −, legg dem foran eller bak de andre, og lagre stjernesystemet ditt som bilde (JPG, eller PNG uten bakgrunn).',
    en: 'The blocks you have given a star, in a spiral of your own. Drag them where you want them: they snap to the spiral, on the line or above and below it. Make them bigger or smaller with + and −, put them in front of or behind the others, and save your star system as an image (JPG, or PNG without background).',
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
  confirmQ: { no: 'Er du sikker på at du vil slette stjernesystemet ditt? Skriv «ja jeg vil slette stjernesystemet mitt» for å slette.', en: 'Are you sure you want to delete your star system? Type «yes I want to delete my star system» to delete it.' },
  confirmWord: { no: 'ja jeg vil slette stjernesystemet mitt', en: 'yes I want to delete my star system' },
  confirmDo: { no: 'Slett stjernesystemet', en: 'Delete the star system' },
  cancel: { no: 'Avbryt', en: 'Cancel' },
  shuffle: { no: 'Randomize', en: 'Randomize' },
  toolsHide: { no: 'Skjul knapper', en: 'Hide buttons' },
  savePhotos: { no: 'Lagre i Bilder', en: 'Save to Photos' },
  toolsShow: { no: 'Vis knapper', en: 'Show buttons' },
  tidy: { no: 'Rydd automatisk', en: 'Arrange automatically' },
  quality: { no: 'Kvalitet', en: 'Quality' },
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
const isPhone = () => { try { return window.matchMedia('(hover: none) and (pointer: coarse)').matches; } catch { return false; } };

const QUALITIES = [
  { key: 'screen', longSide: 1600, no: 'Skjerm', en: 'Screen' },
  { key: 'large', longSide: 2560, no: 'Stor', en: 'Large' },
  { key: 'print', longSide: 3840, no: 'Print (4K)', en: 'Print (4K)' },
];

export function StarsPanel({ lang, items, compact, onClearSizes, onTidy, onShuffle, toolsOn = true, onToggleTools }) {
  const { clear } = useStars();
  const [status, setStatus] = useState(null);
  const [quality, setQuality] = useState('large');
  const [ready, setReady] = useState(null); // a finished picture waiting for a tap to go to Photos
  const [asking, setAsking] = useState(false);
  const [typed, setTyped] = useState('');
  const norm = (v) => v.trim().toLowerCase().replace(/\s+/g, ' ');
  const confirmed = norm(typed) === norm(tx(L.confirmWord, lang));
  // a click anywhere outside the question puts the «Fjern alle» button back, as it was
  const askRef = useRef(null);
  useEffect(() => {
    if (!asking) return undefined;
    const away = (e) => { if (askRef.current && !askRef.current.contains(e.target)) { setAsking(false); setTyped(''); } };
    document.addEventListener('pointerdown', away, true);
    return () => document.removeEventListener('pointerdown', away, true);
  }, [asking]);
  const stop = (e) => e.stopPropagation();

  const downloadImage = async (png) => {
    setStatus(png ? 'making-png' : 'making');
    try {
      const stage = document.querySelector('.spiral-stage[data-own-spiral="true"]');
      const longSide = QUALITIES.find((q) => q.key === quality)?.longSide || 0;
      const blob = await exportSpiral(stage, { withBackground: !png, type: png ? 'image/png' : 'image/jpeg', longSide });
      const name = `Incidentia_Nova_${new Date().toISOString().replace(/\D/g, '').slice(0, 14)}.${png ? 'png' : 'jpg'}`;
      const file = new File([blob], name, { type: blob.type });
      // phones: through the share sheet, where «Save image» puts it in the Photos app
      if (isPhone() && navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: 'Incidentia Nova' });
          setStatus(null);
        } catch (err) {
          if (err?.name === 'AbortError') setStatus(null); // the visitor closed the share sheet
          else { setReady(file); setStatus(null); } // the phone wants a fresh tap: offer a «Lagre i Bilder» button
        }
        return;
      }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = name;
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
          <div className="stars-panel__quality" role="group" aria-label={tx(L.quality, lang)}>
            <span className="mono">{tx(L.quality, lang)}</span>
            {QUALITIES.map((q) => (
              <button key={q.key} type="button" className={`btn btn--small ${quality === q.key ? 'is-on' : ''}`} aria-pressed={quality === q.key} onClick={() => setQuality(q.key)}>
                {q[lang]}
              </button>
            ))}
          </div>
          <button type="button" className="btn btn--solid" onClick={() => downloadImage(false)} disabled={Boolean(status && status !== 'fail')}>
            {status === 'making' ? tx(L.making, lang) : tx(L.jpg, lang)}
          </button>
          <button type="button" className="btn" onClick={() => downloadImage(true)} disabled={Boolean(status && status !== 'fail')}>
            {status === 'making-png' ? tx(L.making, lang) : tx(L.png, lang)}
          </button>
          {onToggleTools && <button type="button" className={`btn btn--small ${toolsOn ? '' : 'is-on'}`} aria-pressed={!toolsOn} onClick={onToggleTools}>{tx(toolsOn ? L.toolsHide : L.toolsShow, lang)}</button>}
          {onShuffle && items.length > 1 && <button type="button" className="btn btn--small" onClick={onShuffle}>{tx(L.shuffle, lang)}</button>}
          {onTidy && <button type="button" className="btn btn--small" onClick={onTidy}>{tx(L.tidy, lang)}</button>}
          {!asking ? (
            <button type="button" className="btn btn--small" onClick={() => { setAsking(true); setTyped(''); }}>{tx(L.clear, lang)}</button>
          ) : (
            <form
              ref={askRef}
              className="stars-panel__confirm"
              onSubmit={(e) => { e.preventDefault(); if (!confirmed) return; clear(); onClearSizes?.(); setAsking(false); setTyped(''); }}
            >
              <p>{tx(L.confirmQ, lang)}</p>
              <input type="text" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder={tx(L.confirmWord, lang)} autoFocus aria-label={tx(L.confirmWord, lang)} />
              <div className="stars-panel__confirm-row">
                <button type="submit" className="btn btn--small btn--danger" disabled={!confirmed}>{tx(L.confirmDo, lang)}</button>
                <button type="button" className="btn btn--small" onClick={() => { setAsking(false); setTyped(''); }}>{tx(L.cancel, lang)}</button>
              </div>
            </form>
          )}
        </div>
      )}
      {ready && (
        <button
          type="button"
          className="btn btn--solid"
          onClick={async () => { try { await navigator.share({ files: [ready], title: 'Incidentia Nova' }); } catch { /* closed */ } setReady(null); }}
        >
          {tx(L.savePhotos, lang)}
        </button>
      )}
      {status === 'fail' && <p className="stars__fail">{tx(L.jpgFail, lang)}</p>}
      <a className="story-nav__next mono" href="#/spiral">{tx(L.back, lang)}</a>
      <p className="stars-panel__copyright">{lang === 'no'
        ? 'Fri til personlig bruk og deling, med navn: Incidentia Nova, Nova Lie 2026.'
        : 'Free for personal use and sharing, with credit: Incidentia Nova, Nova Lie 2026.'}</p>
    </nav>
  );
}
