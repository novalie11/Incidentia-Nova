/**
 * Dark mode: is this picture a dark drawing on a see-through background (a black line drawing, a black PNG)?
 * Those turn light in dark mode, so they can still be seen; photos and coloured pictures keep their own colours.
 * The answer is worked out once per picture, from a tiny copy of it.
 */
const cache = new Map();

export function isDrawing(img) {
  const key = img.currentSrc || img.src;
  if (cache.has(key)) return cache.get(key);
  let res = false;
  try {
    const n = 24;
    const c = document.createElement('canvas');
    c.width = n;
    c.height = n;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(img, 0, 0, n, n);
    const d = g.getImageData(0, 0, n, n).data;
    let clear = 0;
    let opaque = 0;
    let lum = 0;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 40) { clear++; continue; }
      opaque++;
      lum += (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255;
    }
    // at least a little see-through, and what is there is dark
    res = clear > n * n * 0.08 && opaque > 0 && lum / opaque < 0.42;
  } catch {
    res = false; // a picture from another site can't be read: treat it as a photo
  }
  cache.set(key, res);
  return res;
}

/** onLoad for an <img>: marks dark drawings with data-art. */
export function markArt(e) {
  const img = e.currentTarget;
  if (isDrawing(img)) img.setAttribute('data-art', '');
  else img.removeAttribute('data-art');
}
