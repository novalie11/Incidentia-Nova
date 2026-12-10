/**
 * Saves «Mitt stjernesystem» as a picture of the spiral itself – like a screenshot,
 * but without the menu, the side panel or the buttons.
 *   withBackground = true  → the white drafting sheet behind (JPG)
 *   withBackground = false → only the spiral and the elements, on a see-through background (PNG)
 */
import { STAR_SRC } from '../components/StarIcon.jsx';

const PAD = 40; // room around the spiral, in screen pixels

const loadImg = (src) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });

const isDark = () => document.documentElement.classList.contains('theme-dark');

/** Dark mode: black lines in a drawing made in the page become white, as they look on screen. */
function darkenSvg(clone) {
  const BLACK = /^(#000|#000000|black|rgb\(0,\s*0,\s*0\))$/i;
  const WHITE = /^(#fff|#ffffff|white|rgb\(255,\s*255,\s*255\))$/i;
  clone.querySelectorAll('*').forEach((n) => {
    ['fill', 'stroke', 'stop-color'].forEach((a) => {
      const v = n.getAttribute(a);
      if (!v) return;
      if (BLACK.test(v.trim())) n.setAttribute(a, '#ffffff');
      else if (WHITE.test(v.trim())) n.setAttribute(a, '#000000');
    });
  });
}

/** Dark mode: a dark drawing on a see-through background, turned light (the page does this with a CSS filter). */
function inverted(img, w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  const g = c.getContext('2d');
  g.drawImage(img, 0, 0, c.width, c.height);
  try {
    const d = g.getImageData(0, 0, c.width, c.height);
    for (let i = 0; i < d.data.length; i += 4) {
      d.data[i] = 255 - d.data[i];
      d.data[i + 1] = 255 - d.data[i + 1];
      d.data[i + 2] = 255 - d.data[i + 2];
    }
    g.putImageData(d, 0, 0);
  } catch { /* a picture that can't be read: drawn as it is */ }
  return c;
}

function svgToImage(svg, scale = 1) {
  const clone = svg.cloneNode(true);
  if (isDark()) darkenSvg(clone);
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  const r = svg.getBoundingClientRect();
  // drawn at the picture's own resolution, so the lines stay sharp in large prints
  if (!clone.getAttribute('viewBox')) clone.setAttribute('viewBox', `0 0 ${r.width} ${r.height}`);
  clone.setAttribute('width', r.width * scale);
  clone.setAttribute('height', r.height * scale);
  const blob = new Blob([new XMLSerializer().serializeToString(clone)], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  return loadImg(url).finally(() => setTimeout(() => URL.revokeObjectURL(url), 2000));
}

function wrapLines(ctx, text, maxWidth) {
  const out = [];
  String(text || '').split(/\n/).forEach((para) => {
    let line = '';
    para.split(/\s+/).forEach((w) => {
      const test = line ? `${line} ${w}` : w;
      if (line && ctx.measureText(test).width > maxWidth) { out.push(line); line = w; } else line = test;
    });
    out.push(line);
  });
  return out;
}

/** Draws a text card (quote, word, chapter card) roughly as the page shows it. */
function drawTextBox(ctx, el, ox, oy) {
  const r = el.getBoundingClientRect();
  if (r.width < 2 || r.height < 2) return;
  const cs = getComputedStyle(el);
  const x = r.left - ox;
  const y = r.top - oy;
  // every text box gets a solid background, so the text can be read on any picture behind it
  // (also in the PNG without background): its own colour, or the paper's when it has none
  const bg = cs.backgroundColor && cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent'
    ? cs.backgroundColor.replace(/rgba\(([^,]+),([^,]+),([^,]+),[^)]+\)/, 'rgb($1,$2,$3)')
    : isDark() ? '#000000' : '#ffffff';
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, r.width, r.height);
  // the colour band and frame: each side with its own width and colour (dictionary cards have a thick top band)
  const side = (name) => ({ w: parseFloat(cs[`border${name}Width`]) || 0, c: cs[`border${name}Color`], s: cs[`border${name}Style`] });
  const t = side('Top'), rgt = side('Right'), btm = side('Bottom'), lft = side('Left');
  const fill = (b, rx, ry, rw, rh) => { if (b.w > 0 && b.s !== 'none' && b.s !== 'hidden') { ctx.fillStyle = b.c; ctx.fillRect(rx, ry, rw, rh); } };
  fill(t, x, y, r.width, t.w);
  fill(btm, x, y + r.height - btm.w, r.width, btm.w);
  fill(lft, x, y, lft.w, r.height);
  fill(rgt, x + r.width - rgt.w, y, rgt.w, r.height);
  // each span inside is drawn with its own font and colour
  const parts = el.querySelectorAll('span');
  const nodes = parts.length ? [...parts] : [el];
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, r.width, r.height);
  ctx.clip();
  nodes.forEach((n) => {
    const nr = n.getBoundingClientRect();
    const s = getComputedStyle(n);
    if (s.display === 'none' || s.visibility === 'hidden' || !n.textContent.trim()) return;
    ctx.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
    try { ctx.fontVariantCaps = s.fontVariantCaps === 'small-caps' ? 'small-caps' : 'normal'; } catch { /* older browsers */ }
    ctx.fillStyle = s.color;
    ctx.textBaseline = 'top';
    const fs = parseFloat(s.fontSize) || 12;
    const lh = parseFloat(s.lineHeight) || fs * 1.25;
    const pl = parseFloat(s.paddingLeft) || 0;
    const pt = parseFloat(s.paddingTop) || 0;
    const width = Math.max(10, nr.width - pl - (parseFloat(s.paddingRight) || 0));
    const align = s.textAlign === 'center' ? 'center' : s.textAlign === 'right' ? 'right' : 'left';
    ctx.textAlign = align;
    const tx0 = nr.left - ox + pl + (align === 'center' ? width / 2 : align === 'right' ? width : 0);
    let ty = nr.top - oy + pt + Math.max(0, (lh - fs) / 2);
    let text = n.textContent;
    if (s.textTransform === 'uppercase') text = text.toUpperCase();
    wrapLines(ctx, text, width).forEach((line) => {
      ctx.fillText(line, tx0, ty);
      ty += lh;
    });
  });
  ctx.restore();
}

export async function exportSpiral(stage, options = {}) {
  if (!stage) throw new Error('no spiral');
  // no hover-enlarged element in the picture
  stage.classList.add('is-exporting');
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  try {
    return await draw(stage, options);
  } finally {
    stage.classList.remove('is-exporting');
  }
}

async function draw(stage, { withBackground = true, type = 'image/jpeg', longSide = 0 } = {}) {
  const sr = stage.getBoundingClientRect();
  const items = [...stage.querySelectorAll('.spiral-item')].filter((el) => parseFloat(getComputedStyle(el).opacity) > 0.02);
  const guides = stage.querySelector('svg.spiral-guides');

  // The part of the screen that holds the spiral and its elements
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  const grow = (r) => { x0 = Math.min(x0, r.left); y0 = Math.min(y0, r.top); x1 = Math.max(x1, r.right); y1 = Math.max(y1, r.bottom); };
  items.forEach((el) => grow(el.getBoundingClientRect()));
  if (guides) {
    const path = guides.querySelector('path');
    if (path) {
      const b = path.getBBox();
      const g = guides.getBoundingClientRect();
      grow({ left: g.left + b.x, top: g.top + b.y, right: g.left + b.x + b.width, bottom: g.top + b.y + b.height });
    }
  }
  if (!Number.isFinite(x0)) throw new Error('empty');
  x0 = Math.max(sr.left, x0 - PAD);
  y0 = Math.max(sr.top, y0 - PAD);
  x1 = Math.min(sr.right, x1 + PAD);
  y1 = Math.min(sr.bottom, y1 + PAD);
  const w = Math.round(x1 - x0);
  const h = Math.round(y1 - y0);

  // longSide: the picture's longest side in pixels (e.g. 3840 for print); otherwise 2–3× the screen
  const scale = longSide ? longSide / Math.max(w, h) : Math.min(3, Math.max(2, window.devicePixelRatio || 1));
  const cv = document.createElement('canvas');
  cv.width = Math.round(w * scale);
  cv.height = Math.round(h * scale);
  const ctx = cv.getContext('2d');
  ctx.scale(scale, scale);
  ctx.imageSmoothingQuality = 'high';

  // Background: the white drafting sheet
  if (withBackground) {
    ctx.fillStyle = isDark() ? '#000000' : '#ffffff'; // the sheet as it looks now: white, or black in dark mode
    ctx.fillRect(0, 0, w, h);
    const grid = stage.querySelector('svg.drafting-grid');
    if (grid) {
      const g = grid.getBoundingClientRect();
      const img = await svgToImage(grid, scale).catch(() => null);
      if (img) ctx.drawImage(img, g.left - x0, g.top - y0, g.width, g.height);
    }
  }
  // The spiral line itself
  if (guides) {
    const g = guides.getBoundingClientRect();
    const img = await svgToImage(guides, scale).catch(() => null);
    if (img) ctx.drawImage(img, g.left - x0, g.top - y0, g.width, g.height);
  }

  // The elements, smallest first so the large ones lie on top, as on the page
  const star = await loadImg(STAR_SRC).catch(() => null);
  // large pictures: use the full-size image instead of the small preview shown on screen
  const full = new Map();
  await Promise.all(items.map(async (el) => {
    const m = el.querySelector('img.asset-media[data-full]');
    if (!m) return;
    const need = m.getBoundingClientRect().width * scale;
    if (need > (m.naturalWidth || 0) * 1.1) {
      const big = await loadImg(m.dataset.full).catch(() => null);
      if (big) full.set(m, big);
    }
  }));
  items
    .map((el) => ({ el, z: parseInt(el.style.zIndex, 10) || 0 })) // the item's own place, not the hover lift
    .sort((a, b) => a.z - b.z)
    .forEach(({ el }) => {
      ctx.save();
      ctx.globalAlpha = parseFloat(getComputedStyle(el).opacity) || 1;
      const media = el.querySelector('img.asset-media, video.asset-media, .asset img:not(.star-icon), .asset video');
      if (media) {
        const r = media.getBoundingClientRect();
        if (r.width > 0) {
          const src = full.get(media) || media;
          const light = isDark() && media.hasAttribute('data-art'); // drawn white in dark mode, as on the page
          ctx.drawImage(light ? inverted(src, r.width * scale, r.height * scale) : src, r.left - x0, r.top - y0, r.width, r.height);
        }
      } else {
        const box = el.querySelector('.asset-dictcard') || el.querySelector('.asset-text') || el.querySelector('.asset');
        if (box) drawTextBox(ctx, box, x0, y0);
      }
      const badge = el.querySelector('.asset__star img');
      if (badge && star) {
        const r = badge.getBoundingClientRect();
        ctx.globalAlpha = 1;
        ctx.drawImage(star, r.left - x0, r.top - y0, r.width, r.height);
      }
      ctx.restore();
    });

  // throws a SecurityError when the browser treats the images as foreign (e.g. the page opened as a local file)
  return new Promise((resolve, reject) => {
    try {
      cv.toBlob((b) => (b ? resolve(b) : reject(new Error('blob'))), type, 0.92);
    } catch (e) {
      reject(e);
    }
  });
}
