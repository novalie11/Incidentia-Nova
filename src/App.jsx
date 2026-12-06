import { useCallback, useMemo, useState } from 'react';
import { tx } from './i18n.js';
import { archiveItems } from './data/archiveItems.js';
import { blogAsItems, dictionaryWords } from './data/loadContent.js';
import { useHashRoute, useLang, useOrder, useStars, useStarSizes, useStarPlaces, useStarLayers, useViewport, navigate, readStarLangs, readStarFroms } from './lib/hooks.js';

/** Fix every { no, en } text of an item to one language, so a starred element stays in the language it was starred in. */
function inLang(value, l, depth = 0) {
  if (!value || Object.getPrototypeOf(value) !== Object.prototype || depth > 3) return value; // plain objects only
  const keys = Object.keys(value);
  if (keys.length && keys.every((k) => k === 'no' || k === 'en')) {
    const v = value[l] || value[l === 'no' ? 'en' : 'no'];
    return { no: v, en: v };
  }
  const out = {};
  for (const k of keys) out[k] = inLang(value[k], l, depth + 1);
  return out;
}
import Landing from './components/Landing.jsx';
import Spiral from './components/Spiral.jsx';
import Inspector from './components/Inspector.jsx';
import Footer from './components/Footer.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import { FilmBar } from './components/Film.jsx';
import Information from './pages/Information.jsx';
import Dictionary from './pages/Dictionary.jsx';
import Blog from './pages/Blog.jsx';
import { StarsPanel } from './pages/Stars.jsx';

const PAGE_COMPONENTS = {
  information: Information,
  dictionary: Dictionary,
  memorabilia: Blog, // Memorabilia is now part of the blog
  blog: Blog,
};

/**
 * Routes (hash based, so it works on any static host):
 *   #/                 Landing           (Interface 1)
 *   #/spiral           Spiral homepage   (Interface 2)
 *   #/spiral/<id>      Spiral + inspector sidebar (Interface 3)
 *   #/information …    Sub-pages         (Interface 4)
 */
export default function App() {
  const route = useHashRoute();
  const [lang, setLang] = useLang();
  const order = useOrder(archiveItems);
  const stars = useStars();
  const starSizes = useStarSizes();
  const starPlaces = useStarPlaces();
  const starLayers = useStarLayers();
  // the − / + / Foran / Bak buttons in the star system can be hidden (on phones they start hidden: they cover the pictures)
  const [starTools, setStarTools] = useState(() => {
    try {
      const v = window.localStorage.getItem('nova-cosmografia:starTools:v1');
      return v != null ? v === '1' : window.matchMedia('(hover: hover)').matches;
    } catch { return true; }
  });
  const toggleStarTools = () => setStarTools((v) => { try { window.localStorage.setItem('nova-cosmografia:starTools:v1', v ? '0' : '1'); } catch { /* fine */ } return !v; });
  const vp = useViewport();
  const byId = useMemo(() => Object.fromEntries([...archiveItems, ...blogAsItems].map((i) => [i.id, i])), []);
  const starLangs = useMemo(() => readStarLangs(), [stars.ids]); // eslint-disable-line react-hooks/exhaustive-deps
  const starFroms = useMemo(() => readStarFroms(), [stars.ids]); // eslint-disable-line react-hooks/exhaustive-deps
  const starItems = useMemo(
    () => stars.ids.map((id) => byId[id] && { ...inLang(byId[id], starLangs[id] || 'no'), starLang: starLangs[id] || 'no', starFrom: (starFroms[id] || 'spiral').split('|')[0], starAccent: (starFroms[id] || '').split('|')[1], ...(String(starFroms[id]).startsWith('dict') ? { scale: Math.max(byId[id].scale || 0, 1.5) } : {}),
        ...(byId[id].type === 'text' && !byId[id].isWord && !byId[id].isChapter
          ? { scale: Math.max(byId[id].scale || 0, Math.min(2.1, 1 + ((tx(byId[id].text, starLangs[id] || 'no') || '').length / 500))) }
          : {}) }).filter(Boolean),
    [stars.ids, starLangs, starFroms, byId]
  );
  const isStars = route.view === 'stars';
  const isDict = route.view === 'dictionary';
  // the dictionary's words in the order of the dictionary page (alphabetical in the chosen language), for Forrige / Neste
  const dictItems = useMemo(() => {
    const name = (it) => tx(it.word || it.title, lang) || '';
    return dictionaryWords.map((w) => byId[w.id]).filter(Boolean).sort((a, b) => name(a).localeCompare(name(b), lang === 'no' ? 'nb' : 'en'));
  }, [byId, lang]);
  const list = isStars ? starItems : isDict ? dictItems : order.ordered;
  const base = isStars ? '/stars' : isDict ? '/dictionary' : '/spiral';

  const selected = !route.assetId
    ? null
    : route.view === 'spiral'
      ? byId[route.assetId] ?? null
      : isStars
        ? starItems.find((i) => i.id === route.assetId) ?? null // in the language it was starred in
        : isDict
          ? byId[route.assetId] ?? null // a word opened on the dictionary page
          : null;

  const openAsset = useCallback((id) => navigate(`${base}/${encodeURIComponent(id)}`), [base]);
  const closeAsset = useCallback(() => navigate(base), [base]);

  // The landing sits on top of the spiral, so it can fade straight into it
  const isLanding = route.view === 'landing';

  const Page = PAGE_COMPONENTS[route.view];

  return (
    <>
      <ErrorBoundary name="spiral">
      <Spiral
        active={route.view === 'spiral' || isLanding}
        inspectorOpen={route.view === 'spiral' && Boolean(selected)}
        selectedId={route.view === 'spiral' ? selected?.id : null}
        onSelect={openAsset}
        lang={lang}
        items={order.ordered}
        onMove={order.move}
        onResetOrder={order.isCustom ? order.reset : null}
        onBackground={closeAsset}
      />
      </ErrorBoundary>
      {/* «Mitt stjernesystem»: the visitor's own spiral of starred blocks, which they can rearrange */}
      <ErrorBoundary name="stars">
      <Spiral
        active={isStars}
        inspectorOpen={isStars && Boolean(selected)}
        selectedId={isStars ? selected?.id : null}
        onSelect={openAsset}
        lang={lang}
        items={starItems}
        onMove={stars.move}
        repeat={false}
        sizes={starSizes.sizes}
        onResize={starSizes.resize}
        places={starPlaces.places}
        onPlace={starPlaces.place}
        mix={starPlaces.mix}
        layers={starLayers.layers}
        toolsHidden={!starTools}
        onLayer={starLayers.shift}
        onBackground={closeAsset}
        side={<StarsPanel lang={lang} items={starItems} compact={vp.w < 900} onClearSizes={() => { starSizes.reset(); starPlaces.reset(); starLayers.reset(); }} onTidy={starPlaces.any ? starPlaces.reset : null} toolsOn={starTools} onToggleTools={toggleStarTools} onShuffle={() => { stars.shuffle(); starPlaces.reset(); starPlaces.remix(); starSizes.randomize(stars.ids); }} />}
      />
      </ErrorBoundary>
      <ErrorBoundary name="inspector" resetKey={selected?.id || 'none'}>
      <Inspector item={selected} items={list} lang={lang} setLang={setLang} onClose={closeAsset} onNavigate={openAsset} />
      </ErrorBoundary>
      {Page && <ErrorBoundary name="page" key={route.view}><Page key={route.view} lang={lang} selectedId={isDict ? selected?.id : null} onBackground={isDict && selected ? closeAsset : null} /></ErrorBoundary>}
      {!isLanding && <ErrorBoundary name="film" silent><FilmBar lang={lang} /></ErrorBoundary>}
      <Footer current={isLanding ? 'spiral' : route.view === 'memorabilia' ? 'blog' : route.view} lang={lang} setLang={setLang} starCount={starItems.length} />
      {isLanding && <Landing lang={lang} onEnter={() => navigate('/spiral')} />}
    </>
  );
}
