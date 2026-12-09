import { Fragment, useMemo, useState } from 'react';
import { dictionaryWords } from '../data/loadContent.js';
import { tx } from '../i18n.js';

/** The dictionary words to look for in a text: each word (and its inflected forms, e.g. «nystalgiens»), longest first. */
function useMatchers(lang) {
  return useMemo(() => {
    const out = [];
    for (const w of dictionaryWords) {
      const names = new Set([tx(w.word || w.title, 'no'), tx(w.word || w.title, 'en')].filter(Boolean).map((s) => s.trim()));
      for (const n of names) if (n.length >= 5) out.push({ name: n, item: w });
    }
    out.sort((a, b) => b.name.length - a.name.length);
    return out;
  }, [lang]);
}

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** A word from the dictionary inside running text: the definition shows on hover (or a tap), without leaving the page. */
function DictWord({ text, item, lang }) {
  const [open, setOpen] = useState(false);
  const def = tx(item.description, lang) || '';
  return (
    <span className={`dict-link ${open ? 'is-open' : ''}`} onMouseLeave={() => setOpen(false)}>
      <button type="button" className="dict-link__word" onClick={() => setOpen((o) => !o)} aria-expanded={open}>{text}</button>
      <span className="dict-link__pop" role="tooltip">
        <span className="dict-link__title">{tx(item.word || item.title, lang)}</span>
        <span className="dict-link__def">{def.length > 320 ? `${def.slice(0, 300).replace(/\s+\S*$/, '')} …` : def}</span>
        <a className="dict-link__more" href={`#/dictionary/${encodeURIComponent(item.id)}`}>{lang === 'no' ? 'I ordboken →' : 'In the dictionary →'}</a>
      </span>
    </span>
  );
}

/**
 * Splits several running texts into plain pieces and dictionary words, each word marked once in all of them.
 * Pure (no state kept between renders), so React may render it as often as it likes.
 */
export function useDictSplit(texts, lang) {
  const matchers = useMatchers(lang);
  return useMemo(() => {
    const used = new Set();
    return texts.map((text) => {
      const pieces = [];
      let rest = text || '';
      for (;;) {
        let best = null;
        for (const m of matchers) {
          if (used.has(m.item.id)) continue;
          const re = new RegExp(`(^|[^\\p{L}])(${esc(m.name)}\\p{L}*)`, 'iu');
          const r = re.exec(rest);
          if (r && (!best || r.index + r[1].length < best.at)) best = { at: r.index + r[1].length, len: r[2].length, m };
        }
        if (!best) break;
        pieces.push(rest.slice(0, best.at));
        pieces.push({ word: rest.slice(best.at, best.at + best.len), item: best.m.item });
        used.add(best.m.item.id);
        rest = rest.slice(best.at + best.len);
      }
      pieces.push(rest);
      return pieces;
    });
  }, [texts.join('\u0000'), matchers]);
}

/** One text split by useDictSplit, with the dictionary words underlined. */
/** _Title_ in the text is set in italics (book and journal titles). */
function Styled({ text }) {
  return text.split(/_([^_]+)_/).map((part, i) => (i % 2 ? <em key={i}>{part}</em> : <Fragment key={i}>{part}</Fragment>));
}

export default function DictText({ pieces, lang }) {
  return pieces.map((p, k) => (typeof p === 'string'
    ? <Styled key={k} text={p} />
    : <DictWord key={k} text={p.word} item={p.item} lang={lang} />));
}
