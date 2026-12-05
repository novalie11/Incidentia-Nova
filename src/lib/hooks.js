import { useCallback, useEffect, useState } from 'react';

/* ───────── Safe localStorage helpers (private mode / blocked storage won't crash) ───────── */
export function readStore(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw == null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeStore(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable — keep working in memory */
  }
}

/* ───────── Viewport size ───────── */
const readViewport = () => ({ w: window.innerWidth, h: window.innerHeight });

export function useViewport() {
  const [vp, setVp] = useState(readViewport);
  useEffect(() => {
    const onResize = () => setVp(readViewport());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return vp;
}

/* ───────── Hash routing:  #/  #/spiral  #/spiral/<id>  #/information … ───────── */
export const PAGES = ['information', 'dictionary', 'memorabilia', 'blog', 'stars'];

export function parseHash(hash) {
  const [view, id] = hash.replace(/^#\/?/, '').split('/');
  if (view === 'spiral') return { view: 'spiral', assetId: id ? decodeURIComponent(id) : null };
  if (view === 'stars') return { view: 'stars', assetId: id ? decodeURIComponent(id) : null };
  if (view === 'dictionary') return { view: 'dictionary', assetId: id ? decodeURIComponent(id) : null }; // a word opened from the dictionary
  if (PAGES.includes(view)) return { view };
  return { view: 'landing' };
}

export const navigate = (path) => {
  window.location.hash = path;
};

export function useHashRoute() {
  const [route, setRoute] = useState(() => parseHash(window.location.hash));
  useEffect(() => {
    const onHash = () => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  return route;
}

/* ───────── Language (persisted) ───────── */
const LANG_KEY = 'nova-cosmografia:lang';

export function useLang() {
  const [lang, setLangState] = useState(() => (readStore(LANG_KEY, 'no') === 'en' ? 'en' : 'no'));
  useEffect(() => {
    document.documentElement.lang = lang === 'no' ? 'nb' : 'en';
  }, [lang]);
  const setLang = useCallback((next) => {
    setLangState(next);
    writeStore(LANG_KEY, next);
  }, []);
  return [lang, setLang];
}

/* ───────── Light / dark mode (persisted) ───────── */
const THEME_KEY = 'nova-cosmografia:theme';

export function useTheme() {
  const [dark, setDarkState] = useState(() => readStore(THEME_KEY, 'light') === 'dark');
  useEffect(() => {
    document.documentElement.classList.toggle('theme-dark', dark);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#000000' : '#ffffff');
  }, [dark]);
  const setDark = useCallback((next) => {
    setDarkState(next);
    writeStore(THEME_KEY, next ? 'dark' : 'light');
  }, []);
  return [dark, setDark];
}

/* ───────── Comments per asset (persisted in localStorage) ───────── */
const COMMENTS_KEY = 'nova-cosmografia:comments:v1';

export function useComments(itemId) {
  const [all, setAll] = useState(() => readStore(COMMENTS_KEY, {}));

  const update = useCallback((fn) => {
    setAll((prev) => {
      const next = fn(prev);
      writeStore(COMMENTS_KEY, next);
      return next;
    });
  }, []);

  const add = useCallback(
    ({ name, text }) =>
      update((prev) => ({
        ...prev,
        [itemId]: [
          ...(prev[itemId] || []),
          { id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, name, text, date: new Date().toISOString() },
        ],
      })),
    [itemId, update]
  );

  const remove = useCallback(
    (commentId) =>
      update((prev) => ({ ...prev, [itemId]: (prev[itemId] || []).filter((c) => c.id !== commentId) })),
    [itemId, update]
  );

  return { list: all[itemId] || [], add, remove };
}

/* ───────── The visitor's own order along the spiral (persisted) ───────── */
const ORDER_KEY = 'nova-cosmografia:order:v2';

/** Keep stored ids that still exist, then append any new items in their original order. */
function normaliseOrder(stored, ids) {
  const known = new Set(ids);
  const kept = Array.isArray(stored) ? [...new Set(stored)].filter((id) => known.has(id)) : [];
  const keptSet = new Set(kept);
  return [...kept, ...ids.filter((id) => !keptSet.has(id))];
}

export function useOrder(items) {
  const ids = items.map((i) => i.id);
  const [order, setOrder] = useState(() => normaliseOrder(readStore(ORDER_KEY, null), ids));

  /** Move the item at index `from` so it ends up at index `to`. */
  const move = useCallback((from, to) => {
    setOrder((prev) => {
      if (from === to) return prev;
      const next = [...prev];
      const [id] = next.splice(from, 1);
      next.splice(to, 0, id);
      writeStore(ORDER_KEY, next);
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    setOrder(ids);
    writeStore(ORDER_KEY, null);
  }, [ids.join('|')]); // eslint-disable-line react-hooks/exhaustive-deps

  const byId = Object.fromEntries(items.map((i) => [i.id, i]));
  const ordered = order.map((id) => byId[id]);
  const isCustom = order.some((id, i) => id !== ids[i]);
  return { ordered, move, reset, isCustom };
}

/* ───────── Stars: each visitor's favourite blocks (persisted in their own browser) ───────── */
const STARS_KEY = 'nova-cosmografia:stars:v1';
const STARS_EVENT = 'nova-cosmografia:stars';
const STAR_LANG_KEY = 'nova-cosmografia:starLang:v1';

/** The language each star was given in ({ id: 'no' | 'en' }). */
export const readStarLangs = () => readStore(STAR_LANG_KEY, {});
/** Where each star was given ({ id: 'dict' | 'spiral' }): a word starred in the dictionary looks like a dictionary entry in the star system. */
const STAR_FROM_KEY = 'nova-cosmografia:starFrom:v1';
export const readStarFroms = () => readStore(STAR_FROM_KEY, {});

export function useStars() {
  const [ids, setIds] = useState(() => readStore(STARS_KEY, []));
  useEffect(() => {
    const sync = () => setIds(readStore(STARS_KEY, []));
    window.addEventListener(STARS_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(STARS_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);
  const save = (next) => {
    writeStore(STARS_KEY, next);
    setIds(next);
    window.dispatchEvent(new Event(STARS_EVENT));
  };
  const toggle = useCallback((id, from = 'spiral') => {
    const cur = readStore(STARS_KEY, []);
    // remember the language the star was given in: the star system shows it in that language, untranslated
    const langs = readStore(STAR_LANG_KEY, {});
    if (cur.includes(id)) delete langs[id];
    else langs[id] = document.documentElement.lang === 'en' ? 'en' : 'no';
    writeStore(STAR_LANG_KEY, langs);
    const froms = readStore(STAR_FROM_KEY, {});
    if (cur.includes(id)) delete froms[id];
    else froms[id] = from;
    writeStore(STAR_FROM_KEY, froms);
    // a new star goes to the front of the star system (the outer end of the spiral): the newest first, like a timeline
    save(cur.includes(id) ? cur.filter((x) => x !== id) : [id, ...cur]);
  }, []);
  const clear = useCallback(() => { writeStore(STAR_LANG_KEY, {}); writeStore(STAR_FROM_KEY, {}); save([]); }, []);
  /** Move the star at index `from` so it ends up at index `to` (the order of the star spiral). */
  const move = useCallback((from, to) => {
    const cur = [...readStore(STARS_KEY, [])];
    if (from === to || from < 0 || from >= cur.length) return;
    const [id] = cur.splice(from, 1);
    cur.splice(to, 0, id);
    save(cur);
  }, []);
  /** A new, random order for the star system. */
  const shuffle = useCallback(() => {
    const cur = [...readStore(STARS_KEY, [])];
    for (let i = cur.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [cur[i], cur[j]] = [cur[j], cur[i]]; }
    save(cur);
  }, []);
  return { ids, has: (id) => ids.includes(id), toggle, clear, move, shuffle };
}

/* ───────── Size of each element in «Mitt stjernesystem» (a multiplier per star, chosen by the visitor) ───────── */
const STAR_SIZES_KEY = 'nova-cosmografia:starSizes:v1';
export const STAR_SIZE = { step: 1.25, min: 0.5, max: 8 };

export function useStarSizes() {
  const [sizes, setSizes] = useState(() => readStore(STAR_SIZES_KEY, {}));
  /** dir = +1 bigger, -1 smaller, 0 back to normal */
  const resize = useCallback((id, dir) => {
    setSizes((prev) => {
      const cur = prev[id] || 1;
      const raw = dir === 0 ? 1 : dir > 0 ? cur * STAR_SIZE.step : cur / STAR_SIZE.step;
      const v = Math.min(STAR_SIZE.max, Math.max(STAR_SIZE.min, Math.round(raw * 1000) / 1000));
      const next = { ...prev };
      if (Math.abs(v - 1) < 0.01) delete next[id];
      else next[id] = v;
      writeStore(STAR_SIZES_KEY, next);
      return next;
    });
  }, []);
  const reset = useCallback(() => { setSizes({}); writeStore(STAR_SIZES_KEY, {}); }, []);
  /** A random size for every star (from about half to about double, evenly on a log scale). */
  const randomize = useCallback((ids) => {
    const next = {};
    ids.forEach((id) => { next[id] = Math.round(Math.exp((Math.random() * 2 - 1) * Math.log(2.2)) * 1000) / 1000; });
    setSizes(next);
    writeStore(STAR_SIZES_KEY, next);
  }, []);
  return { sizes, resize, reset, randomize };
}

/* Stars placed by hand in «Mitt stjernesystem»: { id: { rel, lane } } — rel = place on the spiral relative to φ,
   lane = on the stroke (0) or over / under it (±1, ±2). Stars without a place are laid out automatically. */
const STAR_PLACES_KEY = 'nova-cosmografia:starPlaces:v1';
const STAR_MIX_KEY = 'nova-cosmografia:starMix:v1';
export function useStarPlaces() {
  const [places, setPlaces] = useState(() => readStore(STAR_PLACES_KEY, {}));
  const place = useCallback((id, where) => {
    setPlaces((prev) => {
      const next = { ...prev, [id]: where };
      writeStore(STAR_PLACES_KEY, next);
      return next;
    });
  }, []);
  const reset = useCallback(() => { setPlaces({}); writeStore(STAR_PLACES_KEY, {}); }, []);
  // «mix»: a number that decides, star by star, whether a star tries the line, over or under it first
  const [mix, setMix] = useState(() => readStore(STAR_MIX_KEY, 0));
  const remix = useCallback(() => { const m = Math.floor(Math.random() * 1e6) + 1; setMix(m); writeStore(STAR_MIX_KEY, m); }, []);
  return { places, place, reset, any: Object.keys(places).length > 0, mix, remix };
}

/* Which star lies on top in «Mitt stjernesystem»: { id: layer } — «Foran» puts a star above all others, «Bak» below. */
const STAR_LAYERS_KEY = 'nova-cosmografia:starLayers:v1';
export function useStarLayers() {
  const [layers, setLayers] = useState(() => readStore(STAR_LAYERS_KEY, {}));
  const shift = useCallback((id, dir) => {
    setLayers((prev) => {
      const vals = Object.values(prev);
      const top = vals.length ? Math.max(...vals) : 0;
      const bottom = vals.length ? Math.min(...vals) : 0;
      const next = { ...prev, [id]: dir > 0 ? Math.max(0, top) + 1 : Math.min(0, bottom) - 1 };
      writeStore(STAR_LAYERS_KEY, next);
      return next;
    });
  }, []);
  const reset = useCallback(() => { setLayers({}); writeStore(STAR_LAYERS_KEY, {}); }, []);
  return { layers, shift, reset };
}
