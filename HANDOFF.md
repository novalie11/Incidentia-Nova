# Handoff note — NOVA COSMOGRAFIA

Context for whoever (human or Claude) picks this project up next.

## What it is
A React 18 + Vite site with four interfaces, on a #FFFFFF background with fine
drafting grid lines in magenta #8B2252, cyan #008B8B and charcoal #1A1A1A:

1. **Landing** (`#/`) — centred PNG `/landing/i-heart-oslo-nova.png` (a spin-off of
   "I ♥︎ NYC"); click anywhere to enter. Shows a dashed placeholder if the PNG is missing.
2. **Infinite spiral** (`#/spiral`) — `overflow: hidden`, logarithmic spiral
   `r = a·e^(bθ)`. Item k sits at θ = k·step + φ; wheel/drag/arrow keys change φ, which
   rotates + scales everything along the same curve (self-similar → infinite). Items repeat
   modulo the list length and are grouped into colour bands/clusters. Max size ≈12vw,
   1.18× scale on hover. Persistent footer: Spiral · Information · The Newstalgic
   Dictionary · Memorabilia · Blog, plus a small NO/EN toggle.
3. **Inspector** (`#/spiral/<id>`) — right sidebar, 50vw (100vw on phones); asset at
   100% width, description, prev/next, comment list + form persisted in localStorage
   (`nova-cosmografia:comments:v1`), prominent NO/EN toggle (language persisted as
   `nova-cosmografia:lang`, default `no`).
4. **Sub-pages** — Information, The Newstalgic Dictionary, Memorabilia, Blog; scrollable,
   with "back to the spiral" buttons.

## Files
- `src/data/archiveItems.js` — spiral items (`id, type, band, src | text, title, description, year, place, seedComments`) + `BANDS`
- `src/data/siteContent.js` — landing image path + all sub-page content (bilingual `{ no, en }`)
- `src/data/placeholders.js` — generates the sample SVG artwork (replace with real files in `public/archive/`)
- `src/i18n.js` — UI labels, `t()` / `tx()` helpers
- `src/lib/hooks.js` — hash routing, viewport, language, comments, safe localStorage
- `src/components/` — `Landing`, `Spiral` (tuning constants in `SPIRAL`), `DraftingGrid` (Swiss grid + Fibonacci golden-rectangle construction), `Inspector`, `AssetView`, `Footer`, `LangToggle`, `SubPage`
- `src/pages/` — `Information`, `Dictionary`, `Memorabilia`, `Blog`
- `src/styles.css` — all styling

## Status
- All four interfaces were checked in a browser (spiral wheel + drag, inspector at 50vw,
  NO/EN switching, comment add/delete, all sub-pages, phone width).
- That check used an in-browser JSX preview because Node.js was not installed on the
  original machine — `npm install && npm run dev` has **not** been run yet.
- Still to do: add the real landing PNG and real archive files; fill in names/contact placeholders.

## Run
```bash
npm install
npm run dev
```

## Iteration 2 (26 Nov 2026)
- Landing graphic added (`public/landing/i-heart-oslo-nova.png`, resized to 2800px wide).
- Palette: green #00FF00 + pink #FF00B3 + black #000000 on pure white; accents blue #0013FF, red #FF0000.
  Band keys are now `pink` | `green` | `black`. Green is used for fills/strokes only (never small text).
- Fonts (self-hosted via @fontsource, no Google request): EB Garamond small caps (labels, menu, headings),
  Baskerville Italic (titles, ledes; Libre Baskerville where Baskerville isn't installed),
  Adobe Garamond Pro Italic (running text; needs an Adobe Fonts kit link in index.html, else EB Garamond Italic).
- Removed every circle/spiral except the main spiral (turn circles, dashed ghost spiral, rays, Fibonacci arcs, registration circles, ◎ glyph).
- Scrolling (wheel/trackpad, swipe on touch) is the only way to travel. Drag-to-rotate and arrow keys removed.
- Drag an item onto another slot on the stroke to move it there in the sequence. Order persists per visitor
  (`nova-cosmografia:order:v1`); a red "Reset the order" button appears when it differs from the default.
  Touch: long-press (320 ms) picks an item up. Inspector prev/next follows the visitor's order.
- The spiral shape is defined in one function, `spiralPoint()` in `Spiral.jsx`.
