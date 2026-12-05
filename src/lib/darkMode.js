import { useEffect, useState } from 'react';
import { readStore, writeStore } from './hooks.js';

/**
 * Dark mode.
 * Instead of turning the whole page over with a filter (which washes out the pink and the green), every rule in
 * the site's own style sheets that uses black or white gets a twin, placed right after it, with the two swapped:
 * white ↔ black, the greys turned the other way. The colours (pink, green, blue, red) are never touched,
 * so they stay exactly as they are. The twins only count when <html> has the class «theme-dark».
 */

const KEY = 'nova-cosmografia:theme';
const DARK = ':where(html.theme-dark)';

// black, white and the see-through greys built from them
const NEUTRAL = /#(?:fff(?:fff)?|000(?:000)?)(?![0-9a-f])|\bwhite\b|\bblack\b|rgba?\(\s*(?:0\s*,\s*0\s*,\s*0|255\s*,\s*255\s*,\s*255)\s*(?:[,/]\s*[\d.]+%?\s*)?\)/gi;

function swap(value) {
  return value.replace(NEUTRAL, (m) => {
    const s = m.toLowerCase().replace(/\s/g, '');
    if (s === '#fff' || s === '#ffffff' || s === 'white') return '#000';
    if (s === '#000' || s === '#000000' || s === 'black') return '#fff';
    const p = s.match(/^rgba?\((\d+),(\d+),(\d+)(?:[,/]([\d.]+%?))?\)$/);
    if (!p) return m;
    const flip = p[1] === '0' ? 255 : 0;
    return p[4] != null ? `rgba(${flip}, ${flip}, ${flip}, ${p[4]})` : `rgb(${flip}, ${flip}, ${flip})`;
  });
}

const COLOR_PROP = /^(--|color$|background|border(-.*)?-color$|outline-color$|box-shadow$|text-shadow$|fill$|stroke$|text-decoration-color$|caret-color$|column-rule-color$|-webkit-text-stroke-color$|accent-color$)/;

function darkSelector(sel) {
  return sel
    .split(',')
    .map((part) => {
      const s = part.trim();
      if (!s) return s;
      if (/^:root\b/.test(s)) return s.replace(/^:root/, 'html.theme-dark');
      if (/^html\b/.test(s)) return s.replace(/^html/, 'html.theme-dark');
      return `${DARK} ${s}`;
    })
    .join(', ');
}

function twinFor(rule) {
  const st = rule.style;
  const decls = [];
  for (let i = 0; i < st.length; i++) {
    const name = st[i];
    if (!COLOR_PROP.test(name)) continue;
    const value = st.getPropertyValue(name);
    if (!value || !NEUTRAL.test(value)) { NEUTRAL.lastIndex = 0; continue; }
    NEUTRAL.lastIndex = 0;
    const imp = st.getPropertyPriority(name) ? ' !important' : '';
    decls.push(`${name}: ${swap(value)}${imp}`);
  }
  if (!decls.length) return null;
  return `${darkSelector(rule.selectorText)} { ${decls.join('; ')}; }`;
}

const done = new WeakSet();

function processList(list, owner) {
  // walk backwards, so inserting a twin right after its rule doesn't disturb the indexes still to come
  for (let i = list.length - 1; i >= 0; i--) {
    const rule = list[i];
    if (rule.type === CSSRule.STYLE_RULE) {
      if (rule.selectorText.includes('theme-dark')) continue; // already a twin, or written for dark mode by hand
      const twin = twinFor(rule);
      if (twin) {
        try { owner.insertRule(twin, i + 1); } catch { /* a selector this browser can't read: skip it */ }
      }
    } else if (rule.type === CSSRule.MEDIA_RULE) {
      if (/\bprint\b/.test(rule.conditionText || rule.media?.mediaText || '')) continue; // printing stays black on white
      processList(rule.cssRules, rule);
    } else if (rule.type === CSSRule.SUPPORTS_RULE) {
      processList(rule.cssRules, rule);
    }
  }
}

export function prepareDarkRules() {
  for (const sheet of document.styleSheets) {
    if (done.has(sheet)) continue;
    let rules;
    try { rules = sheet.cssRules; } catch { continue; } // fonts from Google: not ours, can't be read
    if (!rules.length) continue; // not loaded yet: try again later
    done.add(sheet);
    processList(rules, sheet);
  }
}

/* ── the shared light / dark state (the buttons on both spirals use the same one) ── */
let dark = readStore(KEY, 'light') === 'dark';
const subs = new Set();

function apply() {
  if (dark) prepareDarkRules();
  document.documentElement.classList.toggle('theme-dark', dark);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', dark ? '#000000' : '#ffffff');
}

// a style sheet that arrives later (or is swapped while the site is being edited) gets its twins too
if (typeof window !== 'undefined') {
  const again = () => { if (dark) prepareDarkRules(); };
  window.addEventListener('load', again);
  new MutationObserver(() => window.setTimeout(again, 50)).observe(document.head, { childList: true, subtree: true });
  document.addEventListener('load', (e) => { if (e.target?.tagName === 'LINK') again(); }, true);
}

export function setTheme(next) {
  dark = next;
  writeStore(KEY, dark ? 'dark' : 'light');
  apply();
  subs.forEach((f) => f());
}

export function useTheme() {
  const [, force] = useState(0);
  useEffect(() => {
    const f = () => force((n) => n + 1);
    subs.add(f);
    apply();
    return () => subs.delete(f);
  }, []);
  return [dark, setTheme];
}
