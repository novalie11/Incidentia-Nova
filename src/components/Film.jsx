import { useEffect, useRef, useState } from 'react';
import { tx } from '../i18n.js';

/**
 * A film with sound (a video whose text file says «lyd: ja»): one hidden player for the whole site,
 * so the sound goes on while you scroll the spiral, open another element or change page.
 * The films you see on the spiral and in the sidebar are silent copies that follow it.
 */
let master = null;
let currentSrc = null;
let currentTitle = null;
let currentId = null; // the film's element, so the little player can open it
const subs = new Set();
const emit = () => subs.forEach((f) => f());

function ensure(src, title, id) {
  if (!master) {
    master = document.createElement('video');
    master.setAttribute('playsinline', '');
    master.playsInline = true;
    master.preload = 'auto';
    master.style.display = 'none';
    document.body.appendChild(master);
    ['play', 'pause', 'volumechange', 'ended', 'loadedmetadata'].forEach((ev) => master.addEventListener(ev, emit));
  }
  if (currentSrc !== src) {
    master.src = src;
    currentSrc = src;
  }
  if (title) currentTitle = title;
  if (id) currentId = id;
  return master;
}

export const film = {
  toggle(src, title, id) {
    const v = ensure(src, title, id);
    if (v.paused) v.play().catch(() => {});
    else v.pause();
    emit();
  },
  toggleMute(src, title, id) {
    const v = ensure(src, title, id);
    v.muted = !v.muted;
    emit();
  },
  stop() {
    if (!master) return;
    master.pause();
    master.currentTime = 0;
    currentSrc = null;
    master.removeAttribute('src');
    master.load();
    emit();
  },
};

/** The state of the film player; with `src`, only for that film. */
export function useFilm(src) {
  const [, force] = useState(0);
  useEffect(() => {
    const f = () => force((n) => n + 1);
    subs.add(f);
    return () => subs.delete(f);
  }, []);
  const mine = Boolean(master && currentSrc && (!src || currentSrc === src));
  return {
    mine,
    playing: mine && !master.paused,
    muted: mine ? master.muted : false,
    started: mine && (!master.paused || master.currentTime > 0),
    title: currentTitle,
    id: currentId,
    src: currentSrc,
  };
}

const L = {
  play: { no: 'Spill av', en: 'Play' },
  pause: { no: 'Pause', en: 'Pause' },
  mute: { no: 'Lyd av', en: 'Sound off' },
  unmute: { no: 'Lyd på', en: 'Sound on' },
  stop: { no: 'Stopp filmen', en: 'Stop the film' },
};

/** ▶ / ❚❚ and the sound button, for one film. */
export function FilmControls({ item, lang, className = '' }) {
  const f = useFilm(item.src);
  const stop = (e) => e.stopPropagation();
  return (
    <span className={`film-ctrl ${className}`} onPointerDown={stop} onClick={stop}>
      <button type="button" onClick={() => film.toggle(item.src, item.title, item.id)} aria-label={tx(f.playing ? L.pause : L.play, lang)} title={tx(f.playing ? L.pause : L.play, lang)}>
        {f.playing ? <PauseIcon /> : <PlayIcon />}
      </button>
      <button type="button" onClick={() => film.toggleMute(item.src, item.title, item.id)} aria-label={tx(f.muted ? L.unmute : L.mute, lang)} title={tx(f.muted ? L.unmute : L.mute, lang)} className={f.muted ? 'is-muted' : ''}>
        {f.muted ? <SpeakerOff /> : <SpeakerOn />}
      </button>
    </span>
  );
}

/** A silent copy of the film that follows the hidden player (and shows the film quietly before it is started). */
export function FilmVideo({ item, className, style, variant }) {
  const ref = useRef(null);
  const f = useFilm(item.src);
  useEffect(() => {
    const v = ref.current;
    if (!v) return undefined;
    const sync = () => {
      if (master && currentSrc === item.src && Math.abs(v.currentTime - master.currentTime) > 0.35) {
        try { v.currentTime = master.currentTime; } catch { /* not ready yet */ }
      }
    };
    if (f.playing) {
      sync();
      v.play().catch(() => {});
      const id = window.setInterval(sync, 1500);
      return () => window.clearInterval(id);
    }
    if (f.started) {
      v.pause();
      sync();
    }
    return undefined;
  }, [f.playing, f.started, item.src]);
  return (
    <video
      ref={ref}
      className={className}
      src={item.src}
      style={style}
      autoPlay
      muted
      loop={!f.started}
      playsInline
      preload={variant === 'full' ? 'auto' : 'metadata'}
      draggable={false}
    />
  );
}

/** While a film is going, a small bar at the bottom of the page: pause, sound and stop, wherever you are on the site. */
export function FilmBar({ lang }) {
  const f = useFilm();
  if (!f.started || !f.src) return null;
  const item = { src: f.src, title: f.title, id: f.id };
  return (
    <div className="film-bar" role="region" aria-label={f.title ? tx(f.title, lang) : 'Film'}>
      {/* a click on the little player opens the film itself (on the spiral, in the sidebar) */}
      <a className="film-bar__title" href={f.id ? `#/spiral/${encodeURIComponent(f.id)}` : '#/spiral'} title={lang === 'no' ? 'Se filmen' : 'See the film'}>
        {f.title ? tx(f.title, lang) : 'Film'}
      </a>
      <FilmControls item={item} lang={lang} />
      <button type="button" className="film-bar__stop" onClick={() => film.stop()} aria-label={tx(L.stop, lang)} title={tx(L.stop, lang)}>×</button>
    </div>
  );
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 20 20" width="1em" height="1em" aria-hidden="true">
      <path d="M7 4.5v11l9-5.5z" fill="currentColor" />
    </svg>
  );
}
function PauseIcon() {
  return (
    <svg viewBox="0 0 20 20" width="1em" height="1em" aria-hidden="true">
      <path d="M5.5 4.5h3v11h-3zM11.5 4.5h3v11h-3z" fill="currentColor" />
    </svg>
  );
}
function SpeakerOn() {
  return (
    <svg viewBox="0 0 20 20" width="1em" height="1em" aria-hidden="true">
      <path d="M3 7.5h3l4-3.5v12l-4-3.5H3z" fill="currentColor" />
      <path d="M13 7a4 4 0 0 1 0 6M15 5a7 7 0 0 1 0 10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
function SpeakerOff() {
  return (
    <svg viewBox="0 0 20 20" width="1em" height="1em" aria-hidden="true">
      <path d="M3 7.5h3l4-3.5v12l-4-3.5H3z" fill="currentColor" />
      <path d="M13 7.5l5 5M18 7.5l-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
