// Self-hosted fonts (no Google Fonts request)
import './fonts.css';
import '@fontsource/libre-baskerville/latin-400-italic.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import PasswordGate, { isUnlocked } from './components/PasswordGate.jsx';
import { useState } from 'react';
import Stardust from './components/Stardust.jsx';

/* Every visit — and every reload — starts the story from the beginning. The star system is kept: the stars you gave stay ready.
   A reload also goes back to the front page; a shared link to an element still opens that element. */
try {
  ['nova-cosmografia:order:v2', 'nova-cosmografia:storyHidden'].forEach((k) => window.localStorage.removeItem(k));
} catch { /* storage blocked: nothing to reset */ }
// a reload = this tab has loaded the site before (sessionStorage lives as long as the tab), or the browser says so
let reloaded = performance.getEntriesByType?.('navigation')?.[0]?.type === 'reload';
try {
  if (window.sessionStorage.getItem('incidentia-nova:loaded')) reloaded = true;
  window.sessionStorage.setItem('incidentia-nova:loaded', '1');
} catch { /* storage blocked */ }
if (reloaded && window.location.hash) {
  window.history.replaceState(null, '', window.location.pathname + window.location.search);
}

/** The preview password comes first; then the site as usual. */
function Root() {
  const [ok, setOk] = useState(isUnlocked);
  return (
    <>
      {ok ? <App /> : <PasswordGate onUnlock={() => setOk(true)} />}
      <Stardust />
    </>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Root />
  </StrictMode>
);
