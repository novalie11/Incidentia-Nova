/**
 * «Foliesveip»: a faint hologram sweep over a picture opened large on the blog.
 * The light follows the mouse, or the tilt of a phone; with neither it drifts slowly by itself.
 */
let tiltAsked = false;

/** iPhones only give the tilt after a tap: ask on the tap that opens a picture. */
export function askTilt() {
  if (tiltAsked) return;
  tiltAsked = true;
  try {
    const D = window.DeviceOrientationEvent;
    if (D && typeof D.requestPermission === 'function') D.requestPermission().catch(() => {});
  } catch { /* no tilt: the light drifts by itself */ }
}

/** Moves the light (--lx, --ly in %) on `el` until the returned function is called. */
export function startFoil(el) {
  if (!el || window.matchMedia?.('(hover: hover) and (pointer: fine)').matches) return () => {}; // phones and tablets only
  const set = (x, y) => {
    el.style.setProperty('--lx', `${Math.round(Math.min(1, Math.max(0, x)) * 1000) / 10}%`);
    el.style.setProperty('--ly', `${Math.round(Math.min(1, Math.max(0, y)) * 1000) / 10}%`);
  };
  let manual = false;
  let raf = 0;
  const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const drift = (t) => {
    if (!manual) set(0.5 + Math.sin(t / 3200) * 0.45, 0.4 + Math.cos(t / 4100) * 0.3);
    raf = requestAnimationFrame(drift);
  };
  if (!still) raf = requestAnimationFrame(drift);
  const onMove = (e) => { manual = true; set(e.clientX / window.innerWidth, e.clientY / window.innerHeight); };
  const onTilt = (e) => {
    if (e.gamma == null) return;
    manual = true;
    set(0.5 + e.gamma / 60, 0.3 + (e.beta - 45) / 80);
  };
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('deviceorientation', onTilt);
  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('deviceorientation', onTilt);
  };
}
