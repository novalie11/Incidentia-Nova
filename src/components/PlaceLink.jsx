import { useState } from 'react';
import { MAP_APPS, formatCoords, preferredMapApp, rememberMapApp } from '../lib/maps.js';

/** Where an image was taken: the coordinates, and a button that opens them in the visitor's map app. */
export default function PlaceLink({ coords, place, lang, compact = false }) {
  const [app, setApp] = useState(preferredMapApp);
  const [choosing, setChoosing] = useState(false);
  if (!coords) return null;
  const open = (key) => {
    rememberMapApp(key);
    setApp(key);
    setChoosing(false);
    window.open(MAP_APPS[key].url(coords, place), key === 'geo' ? '_self' : '_blank', 'noopener');
  };
  if (compact) {
    return (
      <a className="place-link place-link--compact mono" href={MAP_APPS[app].url(coords, place)} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>
        ⌖ {place || formatCoords(coords)}
      </a>
    );
  }
  return (
    <div className="place">
      <p className="place__coords mono">
        ⌖ {place ? `${place} · ` : ''}
        {formatCoords(coords)}
      </p>
      <div className="place__actions">
        <button type="button" className="btn btn--small place__open" onClick={() => open(app)}>
          {lang === 'no' ? 'Åpne i kart' : 'Open in maps'} ↗
        </button>
        <button type="button" className="place__choose mono" onClick={() => setChoosing((c) => !c)} aria-expanded={choosing}>
          {MAP_APPS[app].label} ▾
        </button>
      </div>
      {choosing && (
        <ul className="place__apps mono">
          {Object.entries(MAP_APPS).map(([key, a]) => (
            <li key={key}>
              <button type="button" onClick={() => open(key)} aria-current={key === app}>
                {a.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
