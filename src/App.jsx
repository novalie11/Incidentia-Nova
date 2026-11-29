import { useCallback, useMemo } from 'react';
import { archiveItems } from './data/archiveItems.js';
import { blogAsItems } from './data/loadContent.js';
import Cursor from './components/Cursor.jsx';
import { useHashRoute, useLang, useOrder, useStars, useViewport, navigate } from './lib/hooks.js';
import Landing from './components/Landing.jsx';
import Spiral from './components/Spiral.jsx';
import Inspector from './components/Inspector.jsx';
import Footer from './components/Footer.jsx';
import Information from './pages/Information.jsx';
import Dictionary from './pages/Dictionary.jsx';
import Memorabilia from './pages/Memorabilia.jsx';
import Blog from './pages/Blog.jsx';
import { StarsPanel, StarsPrintSheet } from './pages/Stars.jsx';

const PAGE_COMPONENTS = {
  information: Information,
  dictionary: Dictionary,
  memorabilia: Memorabilia,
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
  const vp = useViewport();
  const byId = useMemo(() => Object.fromEntries([...archiveItems, ...blogAsItems].map((i) => [i.id, i])), []);
  const starItems = stars.ids.map((id) => byId[id]).filter(Boolean);
  const isStars = route.view === 'stars';
  const list = isStars ? starItems : order.ordered;
  const base = isStars ? '/stars' : '/spiral';

  const selected = (route.view === 'spiral' || isStars) && route.assetId ? byId[route.assetId] ?? null : null;

  const openAsset = useCallback((id) => navigate(`${base}/${encodeURIComponent(id)}`), [base]);
  const closeAsset = useCallback(() => navigate(base), [base]);

  // The landing sits on top of the spiral, so it can fade straight into it
  const isLanding = route.view === 'landing';

  const Page = PAGE_COMPONENTS[route.view];

  return (
    <>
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
      {/* «Mitt stjernesystem»: the visitor's own spiral of starred blocks, which they can rearrange */}
      <Spiral
        active={isStars}
        inspectorOpen={isStars && Boolean(selected)}
        selectedId={isStars ? selected?.id : null}
        onSelect={openAsset}
        lang={lang}
        items={starItems}
        onMove={stars.move}
        repeat={false}
        onBackground={closeAsset}
        side={<StarsPanel lang={lang} items={starItems} compact={vp.w < 900} />}
      />
      <Inspector item={selected} items={list} lang={lang} setLang={setLang} onClose={closeAsset} onNavigate={openAsset} />
      {Page && <Page key={route.view} lang={lang} />}
      {isStars && <StarsPrintSheet lang={lang} items={starItems} />}
      <Footer current={isLanding ? 'spiral' : route.view} lang={lang} setLang={setLang} />
      {isLanding && <Landing lang={lang} onEnter={() => navigate('/spiral')} />}
      <Cursor />
    </>
  );
}
