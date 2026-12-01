import { memo, useMemo } from 'react';
import { useViewport } from '../lib/hooks.js';

const PHI = (1 + Math.sqrt(5)) / 2;
const C = { pink: '#FF00B3', green: '#00FF00', black: '#000000', blue: '#0013FF' };

const B = Math.log(PHI) / (Math.PI / 2); // same golden spiral as Spiral.jsx: ×φ per quarter turn

/**
 * The golden rectangle and its whirling squares, built from the spiral itself, so the grid always
 * sits exactly under the curve wherever it is fitted (and glides along when the sidebar opens).
 * Points a quarter turn apart on a golden spiral are opposite corners of one square of the
 * Fibonacci subdivision, so each square is drawn straight from two points on the curve.
 */
function golden(fit) {
  if (!fit) return null;
  const pt = (t) => {
    const r = fit.s * Math.exp(B * t);
    return [fit.ex + r * Math.cos(t + fit.al), fit.ey + r * Math.sin(t + fit.al)];
  };
  const P = [];
  for (let j = 0; j < 16; j++) P.push(pt((-j * Math.PI) / 2));
  const square = (a, c) => {
    const mx = (a[0] + c[0]) / 2, my = (a[1] + c[1]) / 2;
    const dx = (c[0] - a[0]) / 2, dy = (c[1] - a[1]) / 2;
    return [a, [mx - dy, my + dx], c, [mx + dy, my - dx]];
  };
  const sq = [];
  for (let j = 0; j < 15; j++) {
    if (Math.hypot(P[j + 1][0] - P[j][0], P[j + 1][1] - P[j][1]) < 2) break;
    sq.push(square(P[j], P[j + 1]));
  }
  const poly = (q) => `M${q.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L')}Z`;
  // the whole golden rectangle = the box around the two largest squares, in their own (rotated) frame
  const s0 = sq[0];
  const ux = s0[1][0] - s0[0][0], uy = s0[1][1] - s0[0][1];
  const ul = Math.hypot(ux, uy) || 1;
  const u = [ux / ul, uy / ul], v = [-u[1], u[0]];
  let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
  for (const p of [...sq[0], ...(sq[1] || [])]) {
    const a = p[0] * u[0] + p[1] * u[1], b = p[0] * v[0] + p[1] * v[1];
    a0 = Math.min(a0, a); a1 = Math.max(a1, a); b0 = Math.min(b0, b); b1 = Math.max(b1, b);
  }
  const at = (a, b) => [a * u[0] + b * v[0], a * u[1] + b * v[1]];
  const rect = poly([at(a0, b0), at(a1, b0), at(a1, b1), at(a0, b1)]);
  // the two diagonals cross in the eye of the spiral
  const line = (p, q) => `M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}`;
  const diag = line(P[0], P[2]) + line(P[1], P[3]);
  return (
    <>
      <path d={rect} stroke={C.black} strokeOpacity="0.18" strokeWidth="0.5" fill="none" />
      <path d={sq.map(poly).join('')} stroke={C.pink} strokeOpacity="0.32" strokeWidth="0.6" fill="none" />
      <path d={diag} stroke={C.blue} strokeOpacity="0.3" strokeWidth="0.5" strokeDasharray="3 5" fill="none" />
    </>
  );
}

function registration(x, y, key) {
  return (
    <g key={key} stroke={C.black} strokeWidth="0.75" fill="none">
      <path d={`M${x - 12} ${y}H${x + 12}M${x} ${y - 12}V${y + 12}`} />
    </g>
  );
}

function build(w, h) {
  const m = Math.max(16, Math.round(w * 0.035));
  const footer = 62;

  // Fine 8px baseline grid + 64px major grid (black)
  let minor = '';
  let major = '';
  for (let x = 0; x <= w; x += 8) (x % 64 === 0 ? (major += `M${x} 0V${h}`) : (minor += `M${x} 0V${h}`));
  for (let y = 0; y <= h; y += 8) (y % 64 === 0 ? (major += `M0 ${y}H${w}`) : (minor += `M0 ${y}H${w}`));

  // 12-column Swiss grid
  const cols = 12;
  const gutter = Math.max(8, w * 0.012);
  const colW = (w - 2 * m - gutter * (cols - 1)) / cols;
  let columns = '';
  for (let c = 0; c < cols; c++) {
    const x0 = m + c * (colW + gutter);
    columns += `M${x0} ${m}V${h - m - footer}M${x0 + colW} ${m}V${h - m - footer}`;
  }

  // Rulers along top & left edges
  let ticks = '';
  for (let x = 0; x <= w; x += 8) ticks += `M${x} 0V${x % 64 === 0 ? 10 : 4}`;
  for (let y = 0; y <= h; y += 8) ticks += `M0 ${y}H${y % 64 === 0 ? 10 : 4}`;

  return (
    <>
      <path d={minor} stroke={C.black} strokeOpacity="0.035" strokeWidth="0.5" fill="none" />
      <path d={major} stroke={C.black} strokeOpacity="0.075" strokeWidth="0.5" fill="none" />
      <path d={columns} stroke={C.black} strokeOpacity="0.12" strokeWidth="0.5" fill="none" />
      <path d={ticks} stroke={C.black} strokeOpacity="0.45" strokeWidth="0.75" fill="none" />
      <rect x={m / 2} y={m / 2} width={w - m} height={h - m - footer + m / 2} fill="none" stroke={C.black} strokeOpacity="0.22" strokeWidth="0.5" />
      {registration(m / 2, m / 2, 'tl')}
      {registration(w - m / 2, m / 2, 'tr')}
      {registration(m / 2, h - footer - m / 2, 'bl')}
      {registration(w - m / 2, h - footer - m / 2, 'br')}
    </>
  );
}

/** Swiss drafting sheet that fills the viewport, with the golden squares lying exactly under the spiral. */
function DraftingGrid({ variant = 'spiral', fit = null }) {
  const { w, h } = useViewport();
  const content = useMemo(() => build(w, h), [w, h]);
  const gold = useMemo(() => golden(fit), [fit]);
  return (
    <svg
      className={`drafting-grid drafting-grid--${variant}`}
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      aria-hidden="true"
    >
      {content}
      {gold}
    </svg>
  );
}

// memo: only redrawn when the page size or the spiral's position changes, not on every scroll frame
export default memo(DraftingGrid);
