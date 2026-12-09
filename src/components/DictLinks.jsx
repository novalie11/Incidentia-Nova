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

/** Running text with the dictionary's words underlined; each word is marked once per page (`used` is shared between paragraphs). */
export default function DictText({ text, lang, used }) {
  const matchers = useMatchers(lang);
  if (!text) return null;
  const parts = [];
  let rest = text;
  let key = 0;
  // find the earliest next match of any not-yet-used word, repeat
  for (;;) {
    let best = null;
    for (const m of matchers) {
      if (used.has(m.item.id)) continue;
      const re = new RegExp(`(^|[^\\p{L}])(${esc(m.name)}\\p{L}*)`, 'iu');
      const r = re.exec(rest);
      if (r && (!best || r.index + r[1].length < best.at)) best = { at: r.index + r[1].length, len: r[2].length, m };
    }
    if (!best) break;
    parts.push(<Fragment key={key++}>{rest.slice(0, best.at)}</Fragment>);
    parts.push(<DictWord key={key++} text={rest.slice(best.at, best.at + best.len)} item={best.m.item} lang={lang} />);
    used.add(best.m.item.id);
    rest = rest.slice(best.at + best.len);
  }
  parts.push(<Fragment key={key++}>{rest}</Fragment>);
  return parts;
}
