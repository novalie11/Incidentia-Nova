import { useEffect, useMemo, useRef, useState } from 'react';
import { BANDS } from '../data/archiveItems.js';
import { t, tx } from '../i18n.js';
import { readStore, useStars, useViewport, writeStore } from '../lib/hooks.js';
import AssetView from './AssetView.jsx';
import StoryNav from './StoryNav.jsx';
import { FilmControls } from './Film.jsx';
import ThemeButtons from './ThemeButtons.jsx';
import StarIcon from './StarIcon.jsx';
import DraftingGrid from './DraftingGrid.jsx';
import Copyright from './Copyright.jsx';

/**
 * Golden spiral  r = s · e^(bθ),  b = ln φ / (π/2)  → the radius grows ×φ (1.618…) every quarter turn.
 *
 * The curve is FIXED and fitted to the screen like a golden rectangle: its outermost turn touches
 * the edges of the page and its eye sits off to the side. Items travel along it: slot k sits at
 * t = k·step + φ (t ≤ 0, the outer end is t = 0). Scrolling changes φ, so items glide in from the
 * outer end and shrink toward the eye (or back out) — endlessly, as items repeat (k mod N).
 * Items that would stick out past the page edge are pushed back inside.
 *
 * Moving:   scrolling (mouse wheel / trackpad, or swiping on touch screens) is the only way to travel.
 * Dragging: drop an item on another place on the stroke to move it there in the sequence.
 */
const PHI_G = (1 + Math.sqrt(5)) / 2;

export const SPIRAL = {
  b: Math.log(PHI_G) / (Math.PI / 2), // golden spiral: ×φ per quarter turn (≈0.306)
  step: Math.PI / 20, // (fallback) angle between slots — items are now spaced by their own size, see `gap`
  gap: 0.7, // space between neighbours, as a multiple of what they need to just touch — raise to spread out, lower to pack
  sizeRatio: 0.32, // average item size relative to its distance from the eye
  sizeMin: 0.2, // automatic size variation: smallest …
  sizeMax: 2.1, // … and largest, as a multiple of the average (per item, stable)
  maxSizeVw: 14, // largest average size on desktop (vw) before variation
  maxSizePx: 420, // no item is ever wider than this (px)
  fadeIn: 0.7, // items fade in over this stretch (rad) at the outer end of the curve
  maxSizeVwNarrow: 24, // … on phones
  minSize: 5, // items smaller than this (px) are not drawn
  hoverSize: 260, // on hover an item grows to about this size (px) …
  hoverScaleMin: 1.2, // … but always at least this much …
  hoverScaleMax: 5, // … and at most this much
  margin: 28, // free space (px) kept between the spiral and the page edge
  navWidth: 250, // the story column on the left (chapters); the spiral is fitted to the space beside it
  navMinWidth: 900, // below this page width the story shows as a slim bar instead
  eyeSide: 'right', // 'right' or 'left' — which side of the page the eye sits on
  strokeMin: 0.333, // stroke width at the eye (0.25 pt) …
  strokeMax: 1.2, // … growing to this at the outer end (px)
  bandStrokeMax: 2.6, // coloured band segments under the items, at the outer end (px)
  wheelSpeed: 0.0016, // φ per wheel pixel
  swipeSpeed: 0.006, // φ per swiped pixel (touch)
  autoSpeed: 0.035, // φ per second when the play button glides through the spiral
  ease: 0.14, // smoothing toward the target φ
  friction: 0.93, // inertia decay after a swipe
  initialPhi: -0.8, // start with chapter I in full view at the outer end
  longPressMs: 320, // touch: hold this long on an item to pick it up
};

const STORY_KEY = 'nova-cosmografia:storyHidden';

const COLORS = { stroke: '#000000', target: '#0011FF', marker: '#FF69C4' };

/** Stable pseudo-random size factor per item (same item → same size), unless the item sets its own `scale`. */
function sizeFactor(item) {
  if (!item) return 1;
  if (item.scale) return item.scale;
  let h = 2166136261;
  for (let i = 0; i < item.id.length; i++) h = Math.imul(h ^ item.id.charCodeAt(i), 16777619);
  const u = ((h >>> 0) % 10007) / 10007; // 0…1
  const curved = u ** 2.2; // many small pieces, some medium, a few large ones
  return SPIRAL.sizeMin + (SPIRAL.sizeMax - SPIRAL.sizeMin) * curved;
}

const ALONG = Math.sqrt(1 + SPIRAL.b ** 2);
/** Stable 0…1 number per id (same star → same nudge every time). */
function hashUnit(id) {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  return ((h >>> 0) % 10007) / 10007;
} // arc length per radian, relative to the radius
const mod = (k, n) => ((k % n) + n) % n;
/** Which item sits in slot k: the list starts at the outer end and continues inward toward the eye,
 *  so scrolling reads the story forward (chapter I first). */
const slotIndex = (k, n) => mod(k, n);
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const FOOTER_H = 58;

/**
 * Fit the golden spiral into the page: try rotations, keep the one whose bounding box best matches
 * the page's proportions with the eye on the chosen side, then scale it to touch the edges.
 */
const fitCache = new Map();
function fitSpiral(w, h, inspectorOpen, navHidden = false) {
  const W = inspectorOpen && w > 760 ? w / 2 : w;
  const key = `${W}x${h}x${w >= SPIRAL.navMinWidth ? 1 : 0}x${navHidden ? 1 : 0}`;
  if (fitCache.has(key)) return fitCache.get(key);
  const m = SPIRAL.margin;
  const nav = navHidden ? 0 : w >= SPIRAL.navMinWidth ? SPIRAL.navWidth : 0;
  const top = navHidden || w >= SPIRAL.navMinWidth ? 0 : 44; // room for the slim story bar on narrow screens
  const area = { x0: m + nav, y0: m + top, x1: W - m, y1: h - FOOTER_H - m };
  const aw = area.x1 - area.x0;
  const ah = area.y1 - area.y0;
  const { b } = SPIRAL;
  let best = null;
  for (let i = 0; i < 144; i++) {
    const al = (i / 144) * 2 * Math.PI;
    let minX = 0, maxX = 0, minY = 0, maxY = 0;
    for (let t = -4 * Math.PI; t <= 0; t += 0.01) {
      const r = Math.exp(b * t);
      const x = r * Math.cos(t + al);
      const y = r * Math.sin(t + al);
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
    }
    const bw = maxX - minX;
    const bh = maxY - minY;
    const s = Math.min(aw / bw, ah / bh);
    const eyeFrac = -minX / bw;
    const sidePenalty = SPIRAL.eyeSide === 'left' ? (eyeFrac > 0.5 ? 1 : 0) : eyeFrac < 0.5 ? 1 : 0;
    const score = -s / Math.min(aw, ah) + sidePenalty; // biggest spiral that fits, eye on the right side
    if (!best || score < best.score) {
      const ox = area.x0 + (aw - bw * s) / 2;
      const oy = area.y0 + (ah - bh * s) / 2;
      best = { score, ex: ox - minX * s, ey: oy - minY * s, s, al, area };
    }
  }
  fitCache.set(key, best);
  return best;
}

/**
 * The star system: every star is placed along the stroke, from the outer end inward, as close to the one before
 * as it can be without overlapping ANY star already placed (also those on the turn outside it).
 * Sizes follow the spiral (smaller toward the eye); `k` scales them all, so that every star fits.
 */
const STAR_GAP = 2; // px between neighbouring stars
const LANE = 0.62;
const LANE_ORDERS = [[0, 1, -1], [1, 0, -1], [-1, 0, 1], [0, -1, 1], [1, -1, 0], [-1, 1, 0]]; // which side a star tries first // a lane beside the stroke: this many star-sizes off the line (over or under)

/** Unit normal of the spiral at t (the same side every time, so lanes stay put). */
function spiralNormal(fit, t) {
  const p = spiralPoint(fit, t);
  const q = spiralPoint(fit, t + 0.001);
  const len = Math.hypot(q.x - p.x, q.y - p.y) || 1;
  return { p, nx: -(q.y - p.y) / len, ny: (q.x - p.x) / len };
}

/** Where a star sits: on the stroke (lane 0) or a lane over / under it, kept inside the page. */
function starAt(fit, area, t, lane, size) {
  const { p, nx, ny } = spiralNormal(fit, t);
  const off = lane * LANE * size;
  const x = clamp(p.x + nx * off, area.x0 + size / 2, Math.max(area.x0 + size / 2, area.x1 - size / 2));
  const y = clamp(p.y + ny * off, area.y0 + size / 2, Math.max(area.y0 + size / 2, area.y1 - size / 2));
  return { x, y, r: p.r };
}

const overlaps = (placed, x, y, size) =>
  placed.some((q) => Math.abs(q.x - x) < (q.size + size) / 2 + STAR_GAP && Math.abs(q.y - y) < (q.size + size) / 2 + STAR_GAP);

/**
 * The star system: stars the visitor has placed by hand stay where they were put (`places`: t relative to φ, and a lane);
 * every other star is laid along the stroke from the outer end inward, as close to the one before as it can be —
 * on the line, or else just over or under it — without overlapping ANY star already there.
 * Sizes follow the spiral (smaller toward the eye); `k` scales them all, so that every star fits.
 */
function packStars({ items, sizeOf, fit, area, phi, tMin, k, places = null, mix = 0, lead = 0.74 }) {
  const out = new Array(items.length);
  const placed = [];
  const visibleAt = (t) => t <= 0 && t >= tMin;
  // 1) the hand-placed ones
  items.forEach((it, i) => {
    const pl = places?.[it.id];
    if (!pl) return;
    const t = phi + pl.rel;
    const r0 = spiralPoint(fit, t).r;
    const size = sizeOf(it, r0, k);
    const { x, y, r } = starAt(fit, area, t, pl.lane || 0, size);
    const visible = visibleAt(t);
    out[i] = { idx: i, t, x, y, size, r, visible, manual: true };
    if (visible) placed.push({ x, y, size });
  });
  // 2) the rest, in order — starting right at the outer end of the curve (lead), so the front isn't left empty
  let t = Math.min(0, phi + lead) - 0.02;
  for (let i = 0; i < items.length; i++) {
    if (out[i]) continue;
    let size, pos, lane = 0;
    for (let guard = 0; guard < 3000; guard++) {
      const r0 = spiralPoint(fit, t).r;
      size = sizeOf(items[i], r0, k);
      if (!visibleAt(t)) { pos = starAt(fit, area, t, 0, size); if (t < tMin) break; t -= Math.max(0.002, (size * 0.5) / (Math.min(r0, fit.s) * ALONG + 1e-6)); continue; }
      let found = false;
      const lanes = mix ? LANE_ORDERS[Math.floor(hashUnit(`${items[i].id}:${mix}`) * LANE_ORDERS.length) % LANE_ORDERS.length] : LANE_ORDERS[0];
      for (const ln of lanes) {
        pos = starAt(fit, area, t, ln, size);
        if (!overlaps(placed, pos.x, pos.y, size)) { lane = ln; found = true; break; }
      }
      if (found) break;
      t -= Math.max(0.001, (size * 0.025) / (r0 * ALONG + 1e-6)); // small steps, so each star stops right beside the one before
    }
    const visible = visibleAt(t);
    out[i] = { idx: i, t, x: pos.x, y: pos.y, size, r: pos.r, visible, lane };
    if (visible) placed.push({ x: pos.x, y: pos.y, size });
    if (lane === 0) t -= Math.max(0.0015, (size * 0.5) / (Math.min(pos.r, fit.s) * ALONG + 1e-6)); // the next one starts half a star further in
  }
  return out;
}

/** The snapped place (t on the spiral, and a lane: on the stroke or over / under it) whose star lands nearest a point. */
function snapToSpiral(fit, area, x, y, sizeAtR, tMin) {
  let best = { t: 0, lane: 0, d: Infinity };
  const test = (t) => {
    const r = spiralPoint(fit, t).r;
    const size = sizeAtR(r);
    for (let lane = -2; lane <= 2; lane++) {
      const at = starAt(fit, area, t, lane, size);
      const d = (at.x - x) ** 2 + (at.y - y) ** 2;
      if (d < best.d) best = { t, lane, d };
    }
  };
  for (let t = 0; t >= tMin; t -= 0.03) test(t); // coarse, then finer around the best — quick enough to follow the mouse
  let t0 = best.t;
  for (let t = t0 + 0.03; t >= t0 - 0.03; t -= 0.003) test(t);
  t0 = best.t;
  for (let t = t0 + 0.003; t >= t0 - 0.003; t -= 0.0005) test(t);
  return best;
}

/** Star system stacking: «Foran» above every star, «Bak» below every star, the rest by size (bigger on top). */
const starZ = (layer, size, word = false) => (layer > 0 ? 60000 + layer : layer < 0 ? Math.max(1, 1000 + layer) : (word ? 50000 : 2000) + Math.round(size));

/** Point on the spiral at parameter t (t = 0 is the outer end). */
function spiralPoint(f, t) {
  const r = f.s * Math.exp(SPIRAL.b * t);
  return { x: f.ex + r * Math.cos(t + f.al), y: f.ey + r * Math.sin(t + f.al), r };
}

/** A filled ribbon along the spiral whose width tapers toward the eye. */
function ribbon(f, t0, t1, widthAt, dt = 0.04) {
  const left = [];
  const right = [];
  const n = Math.max(2, Math.ceil((t1 - t0) / dt));
  for (let i = 0; i <= n; i++) {
    const t = t0 + ((t1 - t0) * i) / n;
    const p = spiralPoint(f, t);
    const q = spiralPoint(f, t + 0.001);
    const len = Math.hypot(q.x - p.x, q.y - p.y) || 1;
    const nx = -(q.y - p.y) / len;
    const ny = (q.x - p.x) / len;
    const hw = widthAt(p.r) / 2;
    left.push(`${(p.x + nx * hw).toFixed(2)} ${(p.y + ny * hw).toFixed(2)}`);
    right.push(`${(p.x - nx * hw).toFixed(2)} ${(p.y - ny * hw).toFixed(2)}`);
  }
  return `M${left.join('L')}L${right.reverse().join('L')}Z`;
}

export default function Spiral({ active, inspectorOpen, selectedId, onSelect, lang, items, onMove, onResetOrder, repeat = true, side = null, onBackground = null, sizes = null, onResize = null, places = null, onPlace = null, mix = 0, layers = null, onLayer = null, toolsHidden = false }) {
  const N = items.length;
  const vp = useViewport();
  const stars = useStars();
  const stageRef = useRef(null);
  // the story column (or the star panel) can be hidden; the choice is remembered
  const [navHidden, setNavHiddenState] = useState(() => readStore(STORY_KEY, false));
  const setNavHidden = (v) => { setNavHiddenState(v); writeStore(STORY_KEY, v); };
  const live = useRef(null);
  if (!live.current) {
    const f = fitSpiral(vp.w, vp.h, inspectorOpen, readStore(STORY_KEY, false));
    live.current = { phi: SPIRAL.initialPhi, target: SPIRAL.initialPhi, vel: 0, fit: { ...f }, swipe: null };
  }
  const opts = useRef({});
  // ▶ the play button: a slow, automatic journey through the spiral (pauses while an element is open)
  const [autoplay, setAutoplay] = useState(false);
  useEffect(() => { if (!active) setAutoplay(false); }, [active]);
  opts.current = { vp, inspectorOpen, bounds: null, navHidden, autoplay: autoplay && !inspectorOpen };

  const [frame, setFrame] = useState(() => ({ phi: live.current.phi, fit: { ...live.current.fit } }));

  /* ── Items are spaced along the curve by their own size, so neighbours don't hide each other ── */
  const layout = useMemo(() => {
    const f = items.map((it) => sizeFactor(it) * (sizes?.[it.id] || 1) * (repeat ? 1 : 0.75));
    const along = Math.sqrt(1 + SPIRAL.b ** 2); // arc length per radian, relative to the radius
    const gapK = repeat ? SPIRAL.gap : 1.0; // the star system: stars sit edge to edge along the stroke, no gaps between them
    let gaps = f.map((fi, i) => (gapK * SPIRAL.sizeRatio * (fi + f[(i + 1) % f.length])) / 2 / along);
    // the element(s) before the story (kapittel: 0) get open space on both sides,
    // so they stand out as the marker where the spiral starts — and where it ends and begins again
    if (repeat) {
      items.forEach((it, i) => {
        if (!it.prologue) return;
        const before = (i - 1 + gaps.length) % gaps.length;
        gaps[before] *= 2.6;
        gaps[i] *= 2.6;
      });
    }
    if (!repeat && f.length > 1) {
      // star system: packed from the outer end; up to 20 stars never take more than ¾ of a turn of the spiral
      const used = gaps.slice(0, -1).reduce((a, g) => a + g, 0) || 1;
      const limit = 1.5 * Math.PI;
      if (f.length <= 25 && used > limit) gaps = gaps.map((g) => (g * limit) / used);
    }
    const start = [];
    let acc = 0;
    gaps.forEach((g) => { start.push(acc); acc += g; });
    return { gaps, start, total: acc || 1 };
  }, [items, repeat, sizes]);

  const starSizeRef = useRef(() => 56); // the star system's size rule, for snapping a dropped star
  const starStart = useRef(null); // the star system's own spacing (from packStars), for travelling to a star
  /** Travel along the spiral so that item i sits at the outer end, in full view. */
  const goTo = (i) => {
    const s = live.current;
    const { total } = layout;
    const start = (!repeat && starStart.current) || layout.start;
    const m = Math.round((s.target + 0.8 - start[i]) / total);
    s.vel = 0;
    s.target = repeat ? m * total + start[i] - 0.8 : start[i] - 0.8;
  };
  // Without repetition (e.g. the star spiral) you can't scroll past the first or the last item
  // (the star system used to stop at its first and last star; now it scrolls freely both ways)

  /* ── The spiral follows the side panel: opening an element, or pressing next/previous, travels to it ── */
  const goToRef = useRef(goTo);
  goToRef.current = goTo;
  useEffect(() => {
    // an element clicked earlier keeps no frame once another one is chosen (Neste/Forrige, arrow keys, closing the panel)
    const el = document.activeElement;
    if (el?.classList?.contains('asset') && el.dataset.id !== selectedId) el.blur();
    if (!selectedId || !repeat) return; // the star system stays where it is when a star is opened
    const i = items.findIndex((it) => it.id === selectedId);
    if (i >= 0) goToRef.current(i);
  }, [selectedId, items]);
  const [drag, setDrag] = useState(null); // { id, k, size, x, y, dx, dy }
  const dragRef = useRef(null);
  const dropTargetRef = useRef(null);
  const suppressClick = useRef(false);
  const [settling, setSettling] = useState(false);

  /* ── Animation loop: ease φ toward its target, apply inertia, glide the centre ── */
  useEffect(() => {
    if (!active) return undefined;
    let raf;
    let last = performance.now();
    const tick = () => {
      const s = live.current;
      const now = performance.now();
      const dt = Math.min(0.25, (now - last) / 1000); // seconds since the last frame (capped after a pause)
      last = now;
      if (opts.current.autoplay && !s.swipe) s.target += SPIRAL.autoSpeed * dt;
      const { vp: v, inspectorOpen: open } = opts.current;
      const target = fitSpiral(v.w, v.h, open, opts.current.navHidden);
      if (!s.swipe) {
        if (Math.abs(s.vel) > 0.00005) {
          s.target += s.vel;
          s.vel *= SPIRAL.friction;
        } else s.vel = 0;
      }
      if (opts.current.bounds) s.target = clamp(s.target, opts.current.bounds[0], opts.current.bounds[1]);
      s.phi += (s.target - s.phi) * SPIRAL.ease;
      // glide the spiral to its new fit (e.g. when the sidebar opens)
      const f = s.fit;
      let dal = target.al - f.al;
      dal = Math.atan2(Math.sin(dal), Math.cos(dal));
      const moving = Math.abs(target.ex - f.ex) > 0.05 || Math.abs(target.ey - f.ey) > 0.05 || Math.abs(target.s - f.s) > 0.05 || Math.abs(dal) > 1e-4;
      if (moving) {
        f.ex += (target.ex - f.ex) * 0.1;
        f.ey += (target.ey - f.ey) * 0.1;
        f.s += (target.s - f.s) * 0.1;
        f.al += dal * 0.1;
      }
      f.area = target.area;
      setFrame((fr) => (Math.abs(fr.phi - s.phi) < 1e-5 && !moving ? fr : { phi: s.phi, fit: { ...f } }));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active]);

  /* ── Mouse wheel / trackpad — the way to travel (non-passive so the page never scrolls) ── */
  useEffect(() => {
    const el = stageRef.current;
    if (!el || !active) return undefined;
    const onWheel = (e) => {
      // over the story column (or the star system's panel): scroll its text when it is longer than the column
      const panel = e.target.closest?.('.story-nav, .story-bar');
      if (panel && panel.scrollHeight > panel.clientHeight + 1) return;
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? opts.current.vp.h : 1;
      const d = (Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX) * unit;
      const s = live.current;
      s.vel = 0;
      s.target += clamp(d, -240, 240) * SPIRAL.wheelSpeed;
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [active]);

  /* ── Touch screens: a swipe is the phone's version of scrolling ── */
  const startSwipe = (e) => {
    const s = live.current;
    s.swipe = { y: e.clientY, x: e.clientX, t: performance.now() };
    s.vel = 0;
    const move = (ev) => {
      const sw = s.swipe;
      if (!sw) return;
      const dy = ev.clientY - sw.y;
      const dx = ev.clientX - sw.x;
      const d = -(Math.abs(dy) >= Math.abs(dx) ? dy : dx) * SPIRAL.swipeSpeed;
      s.target += d;
      const now = performance.now();
      s.vel = 0.7 * ((d / Math.max(8, now - sw.t)) * 16) + 0.3 * s.vel;
      sw.x = ev.clientX;
      sw.y = ev.clientY;
      sw.t = now;
    };
    const up = () => {
      if (s.swipe && performance.now() - s.swipe.t > 90) s.vel = 0;
      s.vel = clamp(s.vel, -0.12, 0.12);
      s.swipe = null;
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  };

  const onStagePointerDown = (e) => {
    if (e.pointerType === 'mouse') return; // mouse: the wheel is the only way to move
    startSwipe(e);
  };

  /* ── Dragging an item to a new place on the stroke ── */
  const onItemPointerDown = (e, node) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    const isTouch = e.pointerType !== 'mouse';
    const x0 = e.clientX;
    const y0 = e.clientY;
    const grab = { dx: x0 - node.x, dy: y0 - node.y };
    let started = false;
    let cancelled = false;
    let timer = null;

    const begin = (x, y) => {
      started = true;
      suppressClick.current = true;
      const d = { id: node.item.id, k: node.k, size: node.size, x: x - grab.dx, y: y - grab.dy, ...grab };
      dragRef.current = d;
      setDrag(d);
      stageRef.current?.classList.add('is-dragging');
      if (isTouch && navigator.vibrate) navigator.vibrate(12);
    };

    // Touch: hold to pick up; moving before that is a normal swipe-scroll.
    // In the star system with its buttons shown (editing), a finger on a star moves the star straight away.
    const quick = !repeat && !toolsHidden;
    if (isTouch && !quick) {
      timer = window.setTimeout(() => !cancelled && begin(x0, y0), SPIRAL.longPressMs);
    }

    const move = (ev) => {
      if (!started) {
        if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 6) return;
        if (isTouch && !quick) {
          cancelled = true;
          window.clearTimeout(timer);
          cleanup();
          startSwipe(ev);
          return;
        }
        begin(ev.clientX, ev.clientY);
      }
      const d = { ...dragRef.current, x: ev.clientX - grab.dx, y: ev.clientY - grab.dy };
      dragRef.current = d;
      setDrag(d);
    };

    const up = () => {
      window.clearTimeout(timer);
      cleanup();
      if (!started) return; // a plain click — handled by onClick
      const d = dragRef.current;
      const target = dropTargetRef.current;
      if (!repeat && onPlace && d) {
        // the star system: the star is put where it was dropped, snapped to the nearest place along the spiral
        const f = live.current.fit;
        const tMinNow = Math.log(SPIRAL.minSize / (SPIRAL.sizeRatio * SPIRAL.sizeMax) / f.s) / SPIRAL.b;
        const it = items[slotIndex(d.k, N)];
        const snap = snapToSpiral(f, f.area, d.x, d.y, (r) => starSizeRef.current(it, r), tMinNow);
        onPlace(d.id, { rel: snap.t - live.current.phi, lane: snap.lane });
      } else if (d && target != null && target !== d.k) {
        onMove(slotIndex(d.k, N), slotIndex(target, N));
      }
      dragRef.current = null;
      setDrag(null);
      setSettling(true);
      window.setTimeout(() => setSettling(false), 480);
      stageRef.current?.classList.remove('is-dragging');
      window.setTimeout(() => { suppressClick.current = false; }, 0);
    };

    function cleanup() {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    }
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  };

  const handleSelect = (id) => {
    if (suppressClick.current) return; // it was a drag, not a click
    const it = items.find((x) => x.id === id);
    if (it?.type === 'pdf' && it.src) { window.open(it.src, '_blank', 'noopener'); return; } // a PDF opens in its own window
    onSelect(id);
  };

  /* ── Geometry for this frame ── */
  const { phi, fit } = frame;
  const { w, h } = vp;
  const { b, step, sizeRatio, minSize } = SPIRAL;
  const cap = ((w < 640 ? SPIRAL.maxSizeVwNarrow : SPIRAL.maxSizeVw) / 100) * w;
  const rMin = minSize / (sizeRatio * SPIRAL.sizeMax);
  const tMin = Math.log(rMin / fit.s) / b;
  const { area } = fit;
  const strokeAt = (max) => (r) => SPIRAL.strokeMin + (max - SPIRAL.strokeMin) * clamp(r / fit.s, 0, 1);

  // First item of each colour cluster (for the band labels) — follows the visitor's order
  const clusterStart = items.map((it, i) => it.band !== items[mod(i - 1, N)].band);
  // With chapters (content/kapitler.txt) the labels follow the story: a label where each sub-chapter begins
  const hasChapters = items.some((it) => it.chapter);
  const subStart = items.map((it, i) => Boolean(it.sub) && !it.isChapter && it.sub.key !== items[mod(i - 1, N)].sub?.key);

  // star system: one size rule, scaled by k so that ALL stars fit on the visible spiral (worked out once per change)
  const starSizeOf = (item, r, k) => {
    const base = Math.min(cap * 3, r * sizeRatio);
    const u = sizes?.[item.id] || 1;
    const want = base * Math.max(0.6, sizeFactor(item)) * u * 0.75 * k;
    // a floor so stars are never tiny out in the open — but toward the eye they shrink away, as on the main spiral
    const deep = clamp(r / (0.3 * fit.s), 0, 1);
    return clamp(want, Math.min(56, Math.min(w, h) * 0.08) * u ** 0.5 * Math.max(0.45, k) * deep, Math.min(w, h) * 0.8);
  };
  // The star system is laid out ONCE (for the spiral as it rests, at its starting point) and then only follows the
  // scrolling: each star keeps its distance along the curve and its lane. Working it out again every frame made it stutter.
  // (worked out for the page without the side panel: opening a star only makes the spiral smaller, nothing moves around)
  const restFit = fitSpiral(w, h, false, navHidden);
  const restTMin = Math.log(rMin / restFit.s) / b;
  const starKey = repeat ? '' : `${mix}#${items.map((it) => it.id).join('|')}#${JSON.stringify(sizes || {})}#${JSON.stringify(places || {})}#${restFit.ex.toFixed(0)},${restFit.ey.toFixed(0)},${restFit.s.toFixed(0)}#${w}x${h}`;
  const starFit = useMemo(() => {
    if (repeat || !N) return null;
    const phiRef = SPIRAL.initialPhi;
    const turns = N <= 25 ? 1.5 * Math.PI : Math.min(4 * Math.PI, (1.5 * Math.PI * N) / 25);
    const limit = Math.max(restTMin, phiRef - turns);
    const pack = (k) => packStars({ items, sizeOf: starSizeOf, fit: restFit, area: restFit.area, phi: phiRef, tMin: restTMin, k, mix, places });
    const auto = (o) => o.filter((n) => !n.manual);
    const fits = (k) => { const o = pack(k); const a = auto(o); return !a.length || a[a.length - 1].t >= limit ? o : null; };
    let k = 1;
    let ok = fits(1);
    if (!ok) {
      let lo = 0.12, hi = 1;
      for (let n = 0; n < 12; n++) { const mid = (lo + hi) / 2; const o = fits(mid); if (o) { lo = mid; ok = o; } else hi = mid; }
      k = lo;
      ok = ok || pack(k);
    }
    // per star: how far along the curve from φ (c), and its lane
    return { k, c: ok.map((n) => n.t - phiRef), lane: ok.map((n) => (n.manual ? null : n.lane || 0)), start: ok.map((n) => phiRef - n.t) };
  }, [starKey]); // eslint-disable-line react-hooks/exhaustive-deps
  // (the layout is kept as it is while scrolling and when a star is opened: the visitor's arrangement never reshuffles)
  const useRest = null;
  starStart.current = starFit ? starFit.start : null;
  starSizeRef.current = (it, r) => starSizeOf(it, r, starFit?.k || 1);

  const nodes = [];
  const bandArcs = Object.fromEntries(Object.keys(BANDS).map((key) => [key, '']));
  const bandWidth = strokeAt(SPIRAL.bandStrokeMax);
  // Item i (in loop m) sits at s = m·total + start[i] along the curve, i.e. at t = φ − s.
  if (!repeat && starFit) {
    // follow the scrolling: same distance along the curve, same lane (hand-placed stars keep their own place)
    const packed = items.map((it, idx) => {
      const pl = places?.[it.id];
      const t = pl ? phi + pl.rel : phi + (useRest ? useRest.c[idx] : starFit.c[idx]);
      const lane = pl ? pl.lane || 0 : (useRest ? useRest.lane[idx] : starFit.lane[idx]) || 0;
      const size = starSizeOf(it, spiralPoint(fit, t).r, starFit.k);
      const at = starAt(fit, area, t, lane, size);
      return { idx, t, x: at.x, y: at.y, size, r: at.r, visible: t <= 0 && t >= tMin };
    });
    packed.forEach((n, i) => {
      if (!n.visible || n.size < minSize) return;
      const item = items[n.idx];
      // coloured band under each star, reaching halfway to its neighbours
      const tPrev = i > 0 ? packed[i - 1].t : n.t + 0.05;
      const tNext = i < packed.length - 1 ? packed[i + 1].t : n.t - 0.05;
      const t0 = (n.t + tNext) / 2;
      const t1 = Math.min(0, (n.t + tPrev) / 2);
      const arcLen = n.r * ALONG * (t1 - t0);
      if (n.r > 1.5 && arcLen > 1.5) bandArcs[item.band] += ribbon(fit, t0, t1, bandWidth, Math.max(0.03, (t1 - t0) / Math.max(2, arcLen / 5)));
      nodes.push({ k: n.idx, th: n.t + fit.al, r: n.r, base: n.size, size: n.size, x: n.x, y: n.y, item, idx: n.idx, fade: 1, key: `0:${item.id}` }); // the star system: no fading at the outer end
    });
  }
  const mFrom = repeat ? Math.floor(phi / layout.total) - 1 : 0;
  const mTo = repeat ? Math.floor((phi - tMin) / layout.total) + 1 : 0;
  for (let m = mFrom; m <= (!repeat && starFit ? mFrom - 1 : mTo); m++) {
    for (let idx = 0; idx < N; idx++) {
      const sPos = m * layout.total + layout.start[idx];
      const t = phi - sPos;
      if (t > 0 || t < tMin) continue;
      const k = m * N + idx;
      const item = items[idx];
      const p = spiralPoint(fit, t);

      // coloured band segment of the spiral under this slot
      // (skipped where the segment would be under ~1.5px long, and drawn with only as many points as it needs:
      //  near the eye there are hundreds of invisible segments, and drawing them all every frame made scrolling lag)
      if (p.r > 1.5 && t < -SPIRAL.fadeIn / 2) {
        const t0 = t - layout.gaps[idx] / 2;
        const t1 = Math.min(0, t + layout.gaps[mod(idx - 1, N)] / 2);
        const arcLen = p.r * ALONG * (t1 - t0);
        if (arcLen > 1.5) bandArcs[item.band] += ribbon(fit, t0, t1, bandWidth, Math.max(0.03, (t1 - t0) / Math.max(2, arcLen / 5)));
      }

      const base = Math.min(repeat ? cap : cap * 3, p.r * sizeRatio);
      let size;
      if (repeat) size = Math.min(SPIRAL.maxSizePx, base * sizeFactor(item));
      else {
        // star system: never tiny (at least ~56 px, even near the eye), and with + they can grow to most of the page height
        const want = base * Math.max(0.6, sizeFactor(item)) * (sizes?.[item.id] || 1) * 0.75;
        size = clamp(want, Math.min(56, Math.min(w, h) * 0.08) * (sizes?.[item.id] || 1) ** 0.5, Math.min(w, h) * 0.8);
      }
      if (size < minSize) continue;
      // star system: some stars are nudged off the stroke (inward or outward, chosen per star and stable),
      // so the tightly packed elements sit beside each other instead of hiding one another
      let px = p.x;
      let py = p.y;
      if (false) { // (nudging stars off the stroke — switched off: they sit on the stroke)
        const h = hashUnit(item.id);
        if (h > 0.35) {
          const q = spiralPoint(fit, t + 0.001);
          const len = Math.hypot(q.x - p.x, q.y - p.y) || 1;
          const nx = -(q.y - p.y) / len;
          const ny = (q.x - p.x) / len;
          // mostly inward, toward the open middle of the page (outward they'd only be squeezed back by the page edge)
          const inward = (fit.ex - p.x) * nx + (fit.ey - p.y) * ny > 0 ? 1 : -1;
          const side = idx % 3 === 2 ? -inward : inward;
          const push = size * (idx % 3 === 2 ? 0.25 : 0.55 + 0.4 * ((h - 0.35) / 0.65)) * side;
          px += nx * push;
          py += ny * push;
        }
      }
      // keep the whole item on the page: squeeze it back inside the edges
      const x = clamp(px, area.x0 + size / 2, Math.max(area.x0 + size / 2, area.x1 - size / 2));
      const y = clamp(py, area.y0 + size / 2, Math.max(area.y0 + size / 2, area.y1 - size / 2));
      nodes.push({ k, th: t + fit.al, r: p.r, base, size, x, y, item, idx, fade: clamp(-t / SPIRAL.fadeIn, 0, 1), key: `${m}:${item.id}` });
    }
  }

  // Star system: gently push overlapping stars apart, so they lie side by side near the stroke
  // instead of hiding behind each other (a few rounds of a simple spring relaxation; the bigger one moves less)
  if (false && !repeat && nodes.length > 1) { // (pushing overlapping stars apart — switched off)
    const gapPx = 8;
    for (let round = 0; round < 40; round++) {
      let moved = false;
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i];
          const c = nodes[j];
          const ox = (a.size + c.size) / 2 + gapPx - Math.abs(a.x - c.x);
          const oy = (a.size + c.size) / 2 + gapPx - Math.abs(a.y - c.y);
          if (ox <= 0 || oy <= 0) continue;
          moved = true;
          const wa = c.size / (a.size + c.size); // the smaller one takes more of the move
          const wc = 1 - wa;
          if (ox < oy) {
            const d = (a.x < c.x ? -1 : 1) * ox * 0.5;
            a.x += d * wa * 2; c.x -= d * wc * 2;
          } else {
            const d = (a.y < c.y ? -1 : 1) * oy * 0.5;
            a.y += d * wa * 2; c.y -= d * wc * 2;
          }
        }
      }
      for (const n of nodes) {
        n.x = clamp(n.x, area.x0 + n.size / 2, Math.max(area.x0 + n.size / 2, area.x1 - n.size / 2));
        n.y = clamp(n.y, area.y0 + n.size / 2, Math.max(area.y0 + n.size / 2, area.y1 - n.size / 2));
      }
      if (!moved) break;
    }
  }

  // Where are we in the story? The item just inside the outer end.
  let currentIdx = 0;
  {
    const focus = phi + 1.1;
    const rem = focus - Math.floor(focus / layout.total) * layout.total;
    for (let i = 0; i < N; i++) if (layout.start[i] <= rem) currentIdx = i;
  }

  // While dragging: lift the dragged item out of its slot and find the nearest free slot
  let dropTarget = null;
  let rendered = nodes;
  if (drag && !repeat && onPlace) {
    // star system: show where the star will land (snapped to the spiral, on the stroke or a lane over / under it)
    const it = items[slotIndex(drag.k, N)];
    const sizeAt = (r) => starSizeOf(it, r, starFit?.k || 1);
    const snap = snapToSpiral(fit, area, drag.x, drag.y, sizeAt, tMin);
    const sz = sizeAt(spiralPoint(fit, snap.t).r);
    const at = starAt(fit, area, snap.t, snap.lane, sz);
    dropTarget = { x: at.x, y: at.y, size: sz, k: null };
  } else if (drag) {
    let best = Infinity;
    for (const n of nodes) {
      if (n.k === drag.k) continue;
      const dist = Math.hypot(n.x - drag.x, n.y - drag.y);
      if (dist < best && dist < n.size * 0.75 + 36) {
        best = dist;
        dropTarget = n;
      }
    }
    const own = items[slotIndex(drag.k, N)];
    rendered = nodes.filter((n) => n.k !== drag.k);
    rendered.push({
      k: drag.k, th: 0, size: drag.size, x: drag.x, y: drag.y, item: own, idx: slotIndex(drag.k, N),
      key: `${Math.floor(drag.k / N)}:${own.id}`, dragging: true,
    });
  }
  dropTargetRef.current = dropTarget ? dropTarget.k : null;

  // the black stroke only changes when the spiral is re-fitted, not while scrolling, so it is drawn once and kept
  const fitKey = `${fit.ex.toFixed(1)},${fit.ey.toFixed(1)},${fit.s.toFixed(2)},${fit.al.toFixed(4)}`;
  const mainCache = useRef({ key: '', d: '' });
  if (mainCache.current.key !== fitKey) {
    const tStart = Math.log(0.6 / fit.s) / b;
    mainCache.current = { key: fitKey, d: ribbon(fit, tStart, 0, strokeAt(SPIRAL.strokeMax), 0.03) };
  }
  const mainPath = mainCache.current.d;
  // the drafting grid follows the curve; a new object only when the fit really changes
  const gridFit = useMemo(() => ({ ex: fit.ex, ey: fit.ey, s: fit.s, al: fit.al }), [fitKey]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── Arrow keys: → next element, ← previous (opens the next one if an element is open) ── */
  const keyRef = useRef(null);
  keyRef.current = (dir) => {
    if (!N) return;
    if (selectedId) {
      const i = items.findIndex((it) => it.id === selectedId);
      if (i >= 0) {
        const next = items[mod(i + dir, N)].id;
        onSelect(next);
        // the frame follows: move the keyboard focus to the newly chosen element once it is drawn
        const focusNext = (tries) => {
          const el = stageRef.current?.querySelector(`.asset[data-id="${CSS.escape(next)}"]`);
          if (el) el.focus({ preventScroll: true });
          else if (tries > 0) requestAnimationFrame(() => focusNext(tries - 1));
        };
        requestAnimationFrame(() => focusNext(20));
        return;
      }
    }
    // from where the spiral is heading (not where it is right now), so quick presses keep stepping
    // (goTo puts item i exactly at target + 0.8, so that is where to read which item we're on)
    const focus = live.current.target + 0.8 + 1e-6;
    const rem = repeat ? focus - Math.floor(focus / layout.total) * layout.total : focus;
    const st = (!repeat && starStart.current) || layout.start;
    let i = 0;
    for (let j = 0; j < N; j++) if (st[j] <= rem) i = j;
    const to = repeat ? mod(i + dir, N) : clamp(i + dir, 0, N - 1);
    const s = live.current;
    s.vel = 0;
    if (repeat) {
      const want = i + dir; // step across the end of the list into the next loop instead of rushing back
      const loop = Math.floor(focus / layout.total) + Math.floor(want / N);
      s.target = loop * layout.total + layout.start[to] - 0.8;
    } else s.target = st[to] - 0.8;
  };
  useEffect(() => {
    if (!active) return undefined;
    const onKey = (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      if (e.altKey || e.metaKey || e.ctrlKey) return;
      if (e.target.closest?.('input, textarea, select, [contenteditable="true"]')) return;
      if (document.querySelector('.landing')) return; // still on the front page
      e.preventDefault();
      keyRef.current(e.key === 'ArrowRight' ? 1 : -1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active]);

  return (
    <div
      className={`spiral-stage ${active ? '' : 'is-hidden'} ${settling ? 'is-settling' : ''} ${toolsHidden ? 'tools-hidden' : ''}`}
      data-own-spiral={repeat ? undefined : 'true'}
      ref={stageRef}
      onPointerDown={onStagePointerDown}
      onClick={(e) => {
        // a click on the white paper behind the spiral closes the sidebar
        if (!inspectorOpen || !onBackground) return;
        // anywhere in the story column (also its chapters) closes the sidebar; the star system's own panel does not
        if (e.target.closest('.story-nav:not(.stars-panel), .story-bar:not(.stars-panel--compact)')) { onBackground(); return; }
        if (e.target.closest('.asset, button, a, nav, aside, .story-nav, .story-bar, .stars-panel')) return;
        onBackground();
      }}
    >
      <DraftingGrid variant="spiral" fit={gridFit} />
      {active && <Copyright lang={lang} />}

      <svg className="spiral-guides" width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
        <path d={mainPath} fill={COLORS.stroke} fillOpacity="0.75" />
        {Object.entries(bandArcs).map(([band, d]) => (
          <path key={band} d={d} fill={BANDS[band].color} fillOpacity="0.9" />
        ))}
        <path d={`M${fit.ex - 6} ${fit.ey}H${fit.ex + 6}M${fit.ex} ${fit.ey - 6}V${fit.ey + 6}`} stroke={COLORS.stroke} strokeWidth="0.333" />
        {dropTarget && (
          <g>
            <rect
              x={dropTarget.x - dropTarget.size / 2 - 6}
              y={dropTarget.y - dropTarget.size / 2 - 6}
              width={dropTarget.size + 12}
              height={dropTarget.size + 12}
              fill="none"
              stroke={COLORS.target}
              strokeWidth="1.5"
              strokeDasharray="5 4"
            />
            <path
              d={`M${dropTarget.x - 8} ${dropTarget.y}H${dropTarget.x + 8}M${dropTarget.x} ${dropTarget.y - 8}V${dropTarget.y + 8}`}
              stroke={COLORS.marker}
              strokeWidth="1.5"
            />
          </g>
        )}
      </svg>

      <div className="spiral-items">
        {rendered.map((node) => {
          const { key, size, base = size, x, y, item, idx, th, dragging, fade = 1 } = node;
          const labelText = hasChapters
            ? subStart[idx] ? `${item.sub.key} ${tx(item.sub.title, lang)}` : null
            : clusterStart[idx] ? tx(BANDS[item.band].label, lang) : null;
          const showLabel = repeat && !dragging && labelText && (hasChapters ? base > 28 : size > 90);
          const opacity = dragging ? 0.92 : repeat ? clamp((base - 10) / 18, 0, 1) * fade : clamp((size - 8) / 22, 0, 1); // the star system: full strength, fading only as they shrink toward the eye
          const hoverScale = clamp(SPIRAL.hoverSize / size, SPIRAL.hoverScaleMin, SPIRAL.hoverScaleMax);
          const selected = item.id === selectedId;
          return (
            <div
              key={key}
              className={`spiral-item ${dragging ? 'is-lifted' : ''}`}
              style={{
                width: size,
                height: size,
                transform: `translate3d(${(x - size / 2).toFixed(1)}px, ${(y - size / 2).toFixed(1)}px, 0)`,
                zIndex: dragging ? 200000 : selected ? 150000 : item.prologue ? 90000 : !repeat ? starZ(layers?.[item.id], size, item.isWord) : item.isWord ? 80000 + Math.round(size) : Math.round(size), // the dictionary words lie on top of the pictures, so they can always be clicked // the chosen element lies in front of everything; the start marker on top of the rest
                opacity,
                '--band': BANDS[item.band].color,
                '--hover-scale': hoverScale.toFixed(2),
                // the star badge shrinks with the element
                '--star': `${clamp(size * 0.16, 7, 26).toFixed(1)}px`,
              }}
            >
              <button
                type="button"
                className={`asset band-${item.band} ${selected ? 'is-selected' : ''} type-${item.type}`}
                data-id={item.id}
                onPointerDown={(e) => onItemPointerDown(e, node)}
                onClick={() => handleSelect(item.id)}
                aria-label={tx(item.title, lang)}
              >
                <AssetView item={item} lang={lang} size={size} />
                {stars.has(item.id) && <span className="asset__star"><StarIcon /></span>}
                {size > 80 && item.type !== 'image' && item.type !== 'text' && (
                  <span className="asset__badge mono">{item.type === 'gif' ? 'GIF' : 'SCR'}</span>
                )}
              </button>
              {item.sound && !dragging && size > 40 && <FilmControls item={item} lang={lang} className="film-ctrl--spiral" />}
              {onResize && !dragging && (
                <span
                  className="size-ctrl"
                  onPointerDown={(e) => { e.stopPropagation(); suppressClick.current = true; window.setTimeout(() => { suppressClick.current = false; }, 400); }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <button type="button" onClick={() => onResize(item.id, -1)} aria-label={lang === 'no' ? 'Mindre' : 'Smaller'} title={lang === 'no' ? 'Mindre' : 'Smaller'}>−</button>
                  <button type="button" onClick={() => onResize(item.id, 1)} aria-label={lang === 'no' ? 'Større' : 'Bigger'} title={lang === 'no' ? 'Større' : 'Bigger'}>+</button>
                  {onLayer && (
                    <>
                      <button type="button" className="size-ctrl__layer" onClick={() => onLayer(item.id, 1)} title={lang === 'no' ? 'Foran de andre' : 'In front of the others'}>{lang === 'no' ? 'Foran' : 'Front'}</button>
                      <button type="button" className="size-ctrl__layer" onClick={() => onLayer(item.id, -1)} title={lang === 'no' ? 'Bak de andre' : 'Behind the others'}>{lang === 'no' ? 'Bak' : 'Back'}</button>
                    </>
                  )}
                </span>
              )}
              {showLabel && (
                <span
                  className="cluster-label mono"
                  style={{
                    left: size / 2 + Math.cos(th) * (size * 0.5 + 12),
                    top: size / 2 + Math.sin(th) * (size * 0.5 + 12),
                  }}
                >
                  ◆ {labelText}
                </span>
              )}
            </div>
          );
        })}
      </div>

      {onResetOrder && (
        <button type="button" className="btn btn--small reset-order reset-order--float" onClick={onResetOrder} onPointerDown={(e) => e.stopPropagation()}>
          {t('resetOrder', lang)}
        </button>
      )}

      {!navHidden && (side || <StoryNav items={items} current={currentIdx} lang={lang} onGo={goTo} compact={w < SPIRAL.navMinWidth} />)}
      <button
        type="button"
        className={`story-toggle mono ${navHidden ? 'is-hidden' : ''} ${w < SPIRAL.navMinWidth ? 'is-compact' : ''}`}
        onClick={() => setNavHidden(!navHidden)}
        onPointerDown={(e) => e.stopPropagation()}
        aria-pressed={!navHidden}
      >
        {navHidden
          ? `▸ ${side ? (lang === 'no' ? 'Vis stjernene' : 'Show stars') : lang === 'no' ? 'Vis fortellingen' : 'Show the story'}`
          : `◂ ${lang === 'no' ? 'Skjul' : 'Hide'}`}
      </button>

      {/* ▶ / ❚❚ just above the language buttons, in front of the pictures */}
      {active && (
        <button
          type="button"
          className={`autoplay-btn ${autoplay ? 'is-on' : ''}`}
          onClick={() => setAutoplay((v) => !v)}
          onPointerDown={(e) => e.stopPropagation()}
          aria-pressed={autoplay}
          aria-label={autoplay ? 'Pause' : lang === 'no' ? 'Spill av' : 'Play'}
          title={autoplay ? 'Pause' : lang === 'no' ? 'Reis sakte gjennom spiralen' : 'Travel slowly through the spiral'}
        >
          {autoplay ? (
            <svg viewBox="0 0 12 12" aria-hidden="true"><rect x="2" y="1.5" width="2.6" height="9" /><rect x="7.4" y="1.5" width="2.6" height="9" /></svg>
          ) : (
            <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1.5 L10.5 6 L3 10.5 Z" /></svg>
          )}
        </button>
      )}
      <aside className="hud hud--readout mono">
        <ThemeButtons lang={lang} />
        <span>r = s·e<sup>bθ</sup></span>
        <span>b = ln φ / ½π = {b.toFixed(4)}</span>
        <span>×φ = 1.618 per ¼ turn</span>
        <span>θ = {phi.toFixed(3)} rad</span>
        <span>turn {(phi / (2 * Math.PI)).toFixed(2)}</span>
      </aside>
    </div>
  );
}

