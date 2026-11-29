import { useEffect, useRef } from 'react';
import cursorSrc from '../assets/cursor-du-er-her.png';

// «DU ER HER» follows the pointer on every page. Browsers cap real cursors at 128 px,
// so the image is drawn as a small layer that follows the mouse instead.
const WIDTH = 170; // px on screen
const HOT = { x: 0.125, y: 0.5 }; // the hot spot: the middle of the star

export default function Cursor() {
  const ref = useRef(null);
  useEffect(() => {
    if (!window.matchMedia?.('(hover: hover) and (pointer: fine)').matches) return undefined; // not on phones
    const root = document.documentElement;
    root.classList.add('has-du-er-her');
    const el = ref.current;
    let raf = 0;
    let x = -999;
    let y = -999;
    const draw = () => {
      raf = 0;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };
    const move = (e) => {
      x = e.clientX;
      y = e.clientY;
      el.classList.add('is-on');
      const over = e.target?.closest?.('a, button, [role="button"], .asset, input, label, select');
      el.classList.toggle('is-over', Boolean(over));
      if (!raf) raf = requestAnimationFrame(draw);
    };
    const leave = () => el.classList.remove('is-on');
    const down = () => el.classList.add('is-down');
    const up = () => el.classList.remove('is-down');
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerdown', down, { passive: true });
    window.addEventListener('pointerup', up, { passive: true });
    document.addEventListener('pointerleave', leave);
    window.addEventListener('blur', leave);
    return () => {
      root.classList.remove('has-du-er-her');
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
      document.removeEventListener('pointerleave', leave);
      window.removeEventListener('blur', leave);
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <div className="du-er-her" ref={ref} aria-hidden="true">
      <img src={cursorSrc} alt="" width={WIDTH} style={{ marginLeft: -WIDTH * HOT.x, marginTop: -(WIDTH * 79 / 360) * HOT.y }} draggable="false" />
    </div>
  );
}
