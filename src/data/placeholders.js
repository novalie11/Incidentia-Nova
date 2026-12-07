/**
 * Placeholder artwork generator.
 *
 * Produces small SVG "drafting sheets" as data URIs so the site works out of
 * the box without any image files. Once you add your own files to
 * /public/archive, just replace `src: placeholderImage(...)` in
 * archiveItems.js with `src: '/archive/your-file.jpg'`.
 */

export const PALETTE = {
  pink: '#FF69C4',
  green: '#00FF00',
  black: '#000000',
  paper: '#FFFFFF',
};

const MONO = 'IBM Plex Mono, Menlo, monospace';

const toUri = (svg) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

const esc = (t) =>
  String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function seeded(seedStr = 'nova') {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  let s = h >>> 0 || 1;
  return () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

const accentFor = (band) => (band === 'green' ? PALETTE.pink : PALETTE.green);

function gridPath(w, h, step) {
  let d = '';
  for (let x = step; x < w; x += step) d += `M${x} 0V${h}`;
  for (let y = step; y < h; y += step) d += `M0 ${y}H${w}`;
  return `<path d="${d}" stroke="${PALETTE.black}" stroke-opacity="0.08" stroke-width="1" fill="none"/>`;
}

function sheet({ w, h, body, label, col, grid = true }) {
  const fs = Math.round(Math.min(w, h) * 0.034);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<rect width="${w}" height="${h}" fill="${PALETTE.paper}"/>
${grid ? gridPath(w, h, 40) : ''}
${body}
<rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" fill="none" stroke="${col}" stroke-width="1"/>
${label ? `<rect x="16" y="${h - 24 - fs * 1.5}" width="${label.length * fs * 0.62 + 16}" height="${fs * 1.7}" fill="${PALETTE.paper}"/>
<text x="24" y="${h - 24 - fs * 0.25}" font-family="${MONO}" font-size="${fs}" fill="${PALETTE.black}" letter-spacing="1">${esc(label)}</text>` : ''}
</svg>`;
}

/** A still image: variant 'orbit' | 'facade' | 'horizon' (random if omitted). */
export function placeholderImage({ seed = 'nova', band = 'pink', variant, label = '', w = 960, h = 720 } = {}) {
  const rand = seeded(seed + band);
  const col = PALETTE[band] || PALETTE.pink;
  const alt = accentFor(band);
  const v = variant || ['orbit', 'facade', 'horizon'][Math.floor(rand() * 3)];
  let body = '';

  if (v === 'orbit') {
    const cx = w * (0.38 + rand() * 0.24);
    const cy = h * (0.42 + rand() * 0.16);
    const R = Math.min(w, h) * (0.22 + rand() * 0.08);
    body += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="${col}"/>`;
    for (let i = 1; i <= 5; i++) {
      body += `<circle cx="${cx}" cy="${cy}" r="${R * (1 + i * 0.22)}" fill="none" stroke="${PALETTE.black}" stroke-opacity="${(0.5 - i * 0.07).toFixed(2)}"/>`;
    }
    const ang = rand() * Math.PI * 2;
    const pr = R * 1.44;
    body += `<circle cx="${cx + Math.cos(ang) * pr}" cy="${cy + Math.sin(ang) * pr}" r="${R * 0.12}" fill="${alt}"/>`;
    body += `<line x1="0" y1="${cy}" x2="${w}" y2="${cy}" stroke="${alt}"/><line x1="${cx}" y1="0" x2="${cx}" y2="${h}" stroke="${alt}"/>`;
  } else if (v === 'facade') {
    const cols = 6;
    const gw = w / cols;
    for (let i = 0; i < 9; i++) {
      const c0 = Math.floor(rand() * cols);
      const span = 1 + Math.floor(rand() * 2);
      const y0 = Math.floor(rand() * 8) * (h / 10);
      const hh = (1 + Math.floor(rand() * 3)) * (h / 10);
      const fill = [col, PALETTE.black, alt][i % 3];
      body += `<rect x="${c0 * gw + 6}" y="${y0 + 6}" width="${span * gw - 12}" height="${hh - 12}" fill="${fill}" fill-opacity="${(0.15 + rand() * 0.85).toFixed(2)}"/>`;
    }
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < cols; c++) {
        if (rand() > 0.55) {
          body += `<rect x="${c * gw + gw * 0.3}" y="${h * 0.12 + r * h * 0.2}" width="${gw * 0.4}" height="${h * 0.1}" fill="none" stroke="${PALETTE.black}" stroke-width="1.5"/>`;
        }
      }
    }
  } else {
    const sunX = w * (0.25 + rand() * 0.5);
    const sunY = h * (0.28 + rand() * 0.12);
    body += `<circle cx="${sunX}" cy="${sunY}" r="${h * 0.13}" fill="${col}"/>`;
    for (let i = 0; i < 5; i++) {
      const base = h * (0.5 + i * 0.1);
      let d = `M0 ${h} L0 ${base}`;
      for (let s = 1; s <= 8; s++) d += ` L${(w * s) / 8} ${base - rand() * h * 0.08}`;
      d += ` L${w} ${h} Z`;
      body += `<path d="${d}" fill="${i % 2 ? PALETTE.black : alt}" fill-opacity="${(0.12 + i * 0.14).toFixed(2)}"/>`;
    }
  }
  return toUri(sheet({ w, h, body, label, col }));
}

/** A browser-window "screenshot". */
export function placeholderScreenshot({ seed = 'nova', band = 'pink', label = '', url = 'nova-cosmografia.no', w = 1200, h = 800 } = {}) {
  const rand = seeded(seed + 'shot');
  const col = PALETTE[band] || PALETTE.pink;
  const alt = accentFor(band);
  let body = `<rect width="${w}" height="56" fill="#F2F2F2"/><line x1="0" y1="56.5" x2="${w}" y2="56.5" stroke="${PALETTE.black}" stroke-opacity=".2"/>`;
  [col, PALETTE.black, alt].forEach((c, i) => {
    body += `<circle cx="${28 + i * 22}" cy="28" r="7" fill="${c}" fill-opacity=".7"/>`;
  });
  body += `<rect x="120" y="14" width="${w - 240}" height="28" rx="14" fill="#fff" stroke="${PALETTE.black}" stroke-opacity=".15"/>`;
  body += `<text x="140" y="33" font-family="${MONO}" font-size="14" fill="${PALETTE.black}" fill-opacity=".7">${esc(url)}</text>`;
  const sw = w * 0.2;
  body += `<rect x="0" y="57" width="${sw}" height="${h - 57}" fill="${col}" fill-opacity=".06"/>`;
  for (let i = 0; i < 12; i++) {
    body += `<rect x="24" y="${92 + i * 36}" width="${(sw - 48) * (0.4 + rand() * 0.6)}" height="9" fill="${PALETTE.black}" fill-opacity=".22"/>`;
  }
  const hx = w * 0.24;
  const hw = w * 0.72;
  body += `<rect x="${hx}" y="90" width="${hw}" height="${h * 0.34}" fill="${col}"/>`;
  body += `<circle cx="${hx + hw * 0.82}" cy="${90 + h * 0.17}" r="${h * 0.11}" fill="none" stroke="#fff" stroke-width="2"/>`;
  body += `<text x="${hx + 32}" y="${90 + h * 0.2}" font-family="Inter, Helvetica, Arial, sans-serif" font-size="${Math.round(h * 0.05)}" font-weight="600" fill="#fff">${esc(label)}</text>`;
  const cy0 = 90 + h * 0.34 + 32;
  for (let c = 0; c < 3; c++) {
    const cx0 = hx + c * (hw / 3);
    body += `<rect x="${cx0 + 4}" y="${cy0}" width="${hw / 3 - 16}" height="${h - cy0 - 40}" fill="none" stroke="${PALETTE.black}" stroke-opacity=".25"/>`;
    body += `<rect x="${cx0 + 20}" y="${cy0 + 16}" width="${hw / 3 - 48}" height="${(h - cy0) * 0.35}" fill="${[alt, PALETTE.black, col][c]}" fill-opacity=".18"/>`;
    for (let l = 0; l < 4; l++) {
      body += `<rect x="${cx0 + 20}" y="${cy0 + 32 + (h - cy0) * 0.35 + l * 18}" width="${(hw / 3 - 48) * (0.5 + rand() * 0.5)}" height="7" fill="${PALETTE.black}" fill-opacity=".2"/>`;
    }
  }
  return toUri(sheet({ w, h, body, label: '', col, grid: false }));
}

/** An animated loop (SVG/SMIL animation — plays like a GIF inside <img>). */
export function placeholderLoop({ seed = 'nova', band = 'pink', label = 'GIF · LOOP', w = 720, h = 720 } = {}) {
  const rand = seeded(seed + 'loop');
  const col = PALETTE[band] || PALETTE.pink;
  const alt = accentFor(band);
  const cx = w / 2;
  const cy = h / 2;
  const R0 = Math.min(w, h) * 0.12;
  const dur = (4 + rand() * 4).toFixed(1);
  let body = '';
  for (let i = 1; i <= 4; i++) {
    body += `<circle cx="${cx}" cy="${cy}" r="${R0 * (1 + i * 0.6)}" fill="none" stroke="${PALETTE.black}" stroke-opacity=".35" stroke-dasharray="${i % 2 ? '4 6' : 'none'}"/>`;
  }
  body += `<circle cx="${cx}" cy="${cy}" r="${R0}" fill="${col}"><animate attributeName="r" values="${R0};${R0 * 1.18};${R0}" dur="2.4s" repeatCount="indefinite"/></circle>`;
  body += `<g><line x1="${cx}" y1="${cy}" x2="${cx + R0 * 3.4}" y2="${cy}" stroke="${alt}" stroke-width="1.5"/><circle cx="${cx + R0 * 2.2}" cy="${cy}" r="${R0 * 0.22}" fill="${alt}"/><animateTransform attributeName="transform" type="rotate" from="0 ${cx} ${cy}" to="360 ${cx} ${cy}" dur="${dur}s" repeatCount="indefinite"/></g>`;
  body += `<g><circle cx="${cx + R0 * 3.4}" cy="${cy}" r="${R0 * 0.12}" fill="${PALETTE.black}"/><animateTransform attributeName="transform" type="rotate" from="360 ${cx} ${cy}" to="0 ${cx} ${cy}" dur="${(dur * 1.7).toFixed(1)}s" repeatCount="indefinite"/></g>`;
  return toUri(sheet({ w, h, body, label, col }));
}

/** An oval portrait frame for Memorabilia. */
export function placeholderPortrait({ band = 'black', label = '', w = 600, h = 760 } = {}) {
  const col = PALETTE[band] || PALETTE.black;
  const body = `
<ellipse cx="${w / 2}" cy="${h * 0.46}" rx="${w * 0.36}" ry="${h * 0.38}" fill="${col}" fill-opacity=".05" stroke="${col}" stroke-width="2"/>
<ellipse cx="${w / 2}" cy="${h * 0.46}" rx="${w * 0.39}" ry="${h * 0.41}" fill="none" stroke="${PALETTE.black}" stroke-opacity=".3"/>
<circle cx="${w / 2}" cy="${h * 0.37}" r="${w * 0.13}" fill="${PALETTE.black}" fill-opacity=".16"/>
<path d="M${w * 0.22} ${h * 0.78} Q${w / 2} ${h * 0.44} ${w * 0.78} ${h * 0.78} Z" fill="${PALETTE.black}" fill-opacity=".16"/>`;
  return toUri(sheet({ w, h, body, label, col }));
}
