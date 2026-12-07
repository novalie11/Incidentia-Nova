import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import compassStar from '../assets/compass-star.png';

const PINK = '#FF69C4';
const DECL = -4.25; // the slightly turned inner «magnetic» dial, as on a sea chart

/** The compass rose: an outer ring of degrees, a turned inner ring, the cross in the middle. Drawn once. */
function Rose() {
  const pt = (r, a) => { const t = ((a - 90) * Math.PI) / 180; return [300 + r * Math.cos(t), 300 + r * Math.sin(t)]; };
  const parts = useMemo(() => {
    const outer = [];
    for (let d = 0; d < 360; d++) {
      const l = d % 10 === 0 ? 14 : d % 5 === 0 ? 9 : 5;
      const [x1, y1] = pt(250, d); const [x2, y2] = pt(250 - l, d);
      outer.push(<line key={`o${d}`} x1={x1} y1={y1} x2={x2} y2={y2} />);
      if (d % 10 === 0) { const [tx, ty] = pt(268, d); outer.push(<text key={`ot${d}`} x={tx} y={ty} transform={`rotate(${d} ${tx} ${ty})`}>{d}</text>); }
    }
    [90, 180, 270].forEach((d) => { const [x1, y1] = pt(278, d); const [x2, y2] = pt(298, d); outer.push(<line key={`oc${d}`} x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth="1.6" />); });
    const inner = [];
    for (let d = 0; d < 360; d += 2) {
      const l = d % 30 === 0 ? 26 : d % 10 === 0 ? 16 : 8;
      const [x1, y1] = pt(190, d); const [x2, y2] = pt(190 - l, d);
      inner.push(<line key={`i${d}`} x1={x1} y1={y1} x2={x2} y2={y2} />);
      if (d % 30 === 0) { const [tx, ty] = pt(206, d); inner.push(<text key={`it${d}`} x={tx} y={ty} transform={`rotate(${d} ${tx} ${ty})`}>{d}</text>); }
    }
    for (let d = 0; d < 360; d++) { const [x1, y1] = pt(198, d); const [x2, y2] = pt(194, d); inner.push(<line key={`f${d}`} x1={x1} y1={y1} x2={x2} y2={y2} />); }
    [0, 90, 180, 270].forEach((d) => { const [x1, y1] = pt(160, d); const [x2, y2] = pt(55, d); inner.push(<line key={`ic${d}`} x1={x1} y1={y1} x2={x2} y2={y2} />); });
    const [ax, ay] = pt(215, 0);
    inner.push(<path key="arrow" d={`M${ax - 6} ${ay + 12} L${ax} ${ay} L${ax + 6} ${ay + 12}`} strokeWidth="1.6" />);
    return { outer, inner };
  }, []);
  return parts;
}

function RoseSvg({ heading, big }) {
  const { outer, inner } = Rose();
  return (
    <svg viewBox="0 -40 600 680" className={`compass__svg ${big ? 'compass__svg--big' : ''}`} aria-hidden="true">
      <g stroke={PINK} fill="none" strokeWidth={big ? 1.1 : 5} fontFamily="Baskerville, 'Libre Baskerville', Georgia, serif" fontSize="11" textAnchor="middle" dominantBaseline="middle">
        <g className="compass__dial" style={{ transform: `rotate(${-heading}deg)` }}>{outer}</g>
        <g className="compass__dial" style={{ transform: `rotate(${-heading + DECL}deg)` }}>{inner}</g>
        {big && (
          <g stroke="none" fill={PINK} fontFamily="Geist, 'Helvetica Neue', Helvetica, Arial, sans-serif" fontSize="12" letterSpacing="1">
            <defs>
              <path id="compass-arc-t" d="M215 300 A85 85 0 0 1 385 300" />
              <path id="compass-arc-b" d="M205 300 A95 95 0 0 0 395 300" />
            </defs>
            <text><textPath href="#compass-arc-t" startOffset="50%">INCIDENTIA NOVA</textPath></text>
            <text><textPath href="#compass-arc-b" startOffset="50%">OSLO · 59°55′N 10°45′Ø</textPath></text>
          </g>
        )}
        <path d="M292 300 H308 M300 292 V308" strokeWidth="1.4" />
        <line x1="300" y1="44" x2="300" y2="18" strokeWidth="1.6" />
      </g>
      {/* Nova's star with the hole, fixed in the north */}
      <image href={compassStar} x="270" y="-40" width="60" height="60" />
    </svg>
  );
}

/** The heading of the phone (0 = north), or null when the device gives none. */
function useHeading(on) {
  const [h, setH] = useState(null);
  useEffect(() => {
    if (!on) return undefined;
    const handler = (e) => {
      const v = e.webkitCompassHeading ?? (e.absolute && e.alpha != null ? 360 - e.alpha : null);
      if (v != null) setH(v);
    };
    window.addEventListener('deviceorientationabsolute', handler);
    window.addEventListener('deviceorientation', handler);
    return () => { window.removeEventListener('deviceorientationabsolute', handler); window.removeEventListener('deviceorientation', handler); };
  }, [on]);
  return h;
}

/** A small pink compass button in the top right corner; tapped, it opens large and works as a compass on a phone. */
export default function Compass({ lang }) {
  const no = lang === 'no';
  const [phone] = useState(() => !window.matchMedia?.('(hover: hover) and (pointer: fine)').matches);
  const [open, setOpen] = useState(false);
  const [on, setOn] = useState(false);
  const [msg, setMsg] = useState('');
  const heading = useHeading(on);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);
  const start = async () => {
    try {
      if (typeof DeviceOrientationEvent !== 'undefined' && DeviceOrientationEvent.requestPermission) {
        if ((await DeviceOrientationEvent.requestPermission()) !== 'granted') throw new Error('no');
      }
      setOn(true);
      setMsg(no ? 'Snu deg rundt – 0 peker mot nord.' : 'Turn around – 0 points north.');
    } catch {
      setMsg(no ? 'Kompasset virker på mobil.' : 'The compass works on a phone.');
    }
  };
  const h = heading ?? 0;
  if (!phone) return null; // only on phones: a computer has no compass
  return (
    <>
      <button type="button" className="compass-btn" onClick={() => setOpen(true)} title={no ? 'Kompass' : 'Compass'} aria-label={no ? 'Kompass' : 'Compass'}>
        <RoseSvg heading={h} />
      </button>
      {open && createPortal(
        <div className="compass" role="dialog" aria-label={no ? 'Kompass' : 'Compass'} onClick={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
          <button type="button" className="compass__close" onClick={() => setOpen(false)} aria-label={no ? 'Lukk' : 'Close'}>×</button>
          <RoseSvg heading={h} big />
          <div className="compass__bar">
            {!on && <button type="button" className="btn compass__start" onClick={start}>{no ? 'Bruk som kompass' : 'Use as a compass'}</button>}
            <p className="compass__msg">{heading != null ? `${Math.round(heading)}°` : msg}</p>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
