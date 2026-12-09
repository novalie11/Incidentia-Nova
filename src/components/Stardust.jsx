import { useEffect, useRef } from 'react';

/* Nova's own symbols (vectors-47–52, 60, 77) in candy-floss pink and light pink */
const icons = Object.values(import.meta.glob('../assets/stardust/*.png', { eager: true, query: '?url', import: 'default' }));

/**
 * «Stjernestøv»: on the blog, small pink symbols trail the mouse (or a finger dragged over the screen),
 * then fall a little, turn and fade. A layer on top that never takes clicks.
 */
export default function Stardust() {
  const layer = useRef(null);
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const el = layer.current;
    let last = 0;
    let live = 0;
    const onMove = (e) => {
      const t = performance.now();
      if (!/^#\/blogg?(\/|$)/.test(window.location.hash)) return; // only on the blog
      if (t - last < 16 || live > 160 || !icons.length) return;
      last = t;
      const n = 2 + Math.floor(Math.random() * 3); // a small burst of 2–4 per step
      for (let k = 0; k < n; k += 1) {
        const img = document.createElement('img');
        img.src = icons[Math.floor(Math.random() * icons.length)];
        img.alt = '';
        img.className = 'stardust__p';
        const s = 6 + Math.random() * 18;
        img.style.width = `${s}px`;
        img.style.left = `${e.clientX - s / 2 + (Math.random() * 24 - 12)}px`;
        img.style.top = `${e.clientY - s / 2 + (Math.random() * 16 - 8)}px`;
        el.appendChild(img);
        live += 1;
        const done = () => { img.remove(); live -= 1; };
        if (!img.animate) { setTimeout(done, 900); continue; }
        const a = img.animate(
          [
            { transform: 'translate(0,0) rotate(0deg) scale(1)', opacity: 1 },
            { transform: `translate(${Math.random() * 50 - 25}px, ${30 + Math.random() * 60}px) rotate(${Math.random() * 240 - 120}deg) scale(0.3)`, opacity: 0 },
          ],
          { duration: 900 + Math.random() * 700, easing: 'cubic-bezier(.2,.6,.4,1)' },
        );
        a.onfinish = done;
        a.oncancel = done;
      }
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);
  return <div ref={layer} className="stardust" aria-hidden="true" />;
}
