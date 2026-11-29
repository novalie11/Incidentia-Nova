import { memo, useMemo } from 'react';
import { useViewport } from '../lib/hooks.js';

const PHI = (1 + Math.sqrt(5)) / 2;
const C = { pink: '#FF00B3', green: '#00FF00', black: '#000000', blue: '#0013FF' };

/**
 * Golden-rectangle subdivision (squares only — no arcs, so the only
 * spiral on the page is the main one), drawn as fine pink lines.
 */
function fibonacci(x, y, w, h, steps = 11) {
  let squares = '';
  let arcs = '';
  let dir = w >= h ? 0 : 1;
  for (let i = 0; i < steps; i++, dir = (dir + 1) % 4) {
    if (dir === 0) {
      const s = h;
      squares += `M${x} ${y}h${s}v${s}h${-s}z`;
      arcs += `M${x} ${y + s}A${s} ${s} 0 0 1 ${x + s} ${y}`;
      x += s; w -= s;
    } else if (dir === 1) {
      const s = w;
      squares += `M${x} ${y}h${s}v${s}h${-s}z`;
      arcs += `M${x} ${y}A${s} ${s} 0 0 1 ${x + s} ${y + s}`;
      y += s; h -= s;
    } else if (dir === 2) {
      const s = h;
      squares += `M${x + w - s} ${y}h${s}v${s}h${-s}z`;
      arcs += `M${x + w} ${y}A${s} ${s} 0 0 1 ${x + w - s} ${y + s}`;
      w -= s;
    } else {
      const s = w;
      squares += `M${x} ${y + h - s}h${s}v${s}h${-s}z`;
      arcs += `M${x + s} ${y + h}A${s} ${s} 0 0 1 ${x} ${y + h - s}`;
      h -= s;
    }
  }
  return { squares, arcs };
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
  const footer = 56;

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

  // Golden rectangle, as large as fits the drawing area
  const aw = w - 2 * m;
  const ah = h - 2 * m - footer;
  let gw;
  let gh;
  if (aw >= ah) {
    gh = Math.min(ah, aw / PHI);
    gw = gh * PHI;
  } else {
    gw = Math.min(aw, ah / PHI);
    gh = gw * PHI;
  }
  const gx = (w - gw) / 2;
  const gy = m + (ah - gh) / 2;
  const fib = fibonacci(gx, gy, gw, gh);
  const diag =
    aw >= ah
      ? `M${gx} ${gy + gh}L${gx + gw} ${gy}M${gx + gh} ${gy + gh}L${gx + gw} ${gy + gh - (gw - gh)}`
      : `M${gx} ${gy}L${gx + gw} ${gy + gh}M${gx} ${gy + gw}L${gx + gw - (gh - gw)} ${gy + gw}`;

  return (
    <>
      <path d={minor} stroke={C.black} strokeOpacity="0.035" strokeWidth="0.5" fill="none" />
      <path d={major} stroke={C.black} strokeOpacity="0.075" strokeWidth="0.5" fill="none" />
      <path d={columns} stroke={C.black} strokeOpacity="0.12" strokeWidth="0.5" fill="none" />
      <path d={ticks} stroke={C.black} strokeOpacity="0.45" strokeWidth="0.75" fill="none" />
      <rect x={m / 2} y={m / 2} width={w - m} height={h - m - footer + m / 2} fill="none" stroke={C.black} strokeOpacity="0.22" strokeWidth="0.5" />
      <path d={fib.squares} stroke={C.pink} strokeOpacity="0.32" strokeWidth="0.6" fill="none" />
      <path d={diag} stroke={C.blue} strokeOpacity="0.3" strokeWidth="0.5" strokeDasharray="3 5" fill="none" />
      {registration(m / 2, m / 2, 'tl')}
      {registration(w - m / 2, m / 2, 'tr')}
      {registration(m / 2, h - footer - m / 2, 'bl')}
      {registration(w - m / 2, h - footer - m / 2, 'br')}
    </>
  );
}

/** Static Swiss / Fibonacci drafting sheet that fills the viewport. */
function DraftingGrid({ variant = 'spiral' }) {
  const { w, h } = useViewport();
  const content = useMemo(() => build(w, h), [w, h]);
  return (
    <svg
      className={`drafting-grid drafting-grid--${variant}`}
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      aria-hidden="true"
    >
      {content}
    </svg>
  );
}

// memo: the grid never changes while the spiral scrolls, so it is not redrawn on every frame
export default memo(DraftingGrid);
