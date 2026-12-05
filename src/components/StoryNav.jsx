import { useState } from 'react';
import { chapters } from '../data/loadContent.js';
import { tx } from '../i18n.js';

/**
 * The story column on the left of the spiral: the eight chapters, where you are now,
 * the sub-chapters of the current chapter and what comes next. Click to travel there.
 */
export default function StoryNav({ items, current, lang, onGo, compact }) {
  const [listOpen, setListOpen] = useState(false); // phones: the chapter list folds out under the bar
  if (!chapters.length || !items.length) return null;
  const here = items[current];
  const chNum = here?.chapter?.num;
  const subKey = here?.isChapter ? null : here?.sub?.key;

  const firstOf = (pred) => items.findIndex(pred);
  const chapterIndex = (num) => firstOf((it) => it.id === `kapittel-${num}`);
  const subIndex = (key) => firstOf((it) => !it.isChapter && it.sub?.key === key);

  // the reading order of the story: chapter, its sub-chapters, next chapter …
  const steps = chapters.flatMap((c) => [
    { kind: 'chapter', num: c.num, label: `${c.roman}. ${tx(c.title, lang)}`, index: chapterIndex(c.num) },
    ...c.subs.filter((s) => subIndex(s.key) >= 0).map((s) => ({ kind: 'sub', num: c.num, key: s.key, label: `${s.key} ${tx(s.title, lang)}`, index: subIndex(s.key) })),
  ]);
  const pos = steps.findIndex((s) => (subKey ? s.kind === 'sub' && s.key === subKey : s.kind === 'chapter' && s.num === chNum));
  const next = steps[(pos + 1) % steps.length];
  const nextLabel = lang === 'no' ? 'Neste' : 'Next';
  const go = (i) => i >= 0 && onGo(i);
  const stop = (e) => e.stopPropagation();

  const currentChapter = chapters.find((c) => c.num === chNum);
  const currentSub = currentChapter?.subs.find((s) => s.key === subKey);

  if (compact) {
    // phones: where you are (tap for every chapter) and what comes next
    const pick = (i) => { setListOpen(false); go(i); };
    return (
      <nav className={`story-bar story-bar--phone ${listOpen ? 'is-open' : ''}`} aria-label={lang === 'no' ? 'Fortellingen' : 'The story'} onPointerDown={stop}>
        <button type="button" className="story-bar__here" onClick={() => setListOpen((v) => !v)} aria-expanded={listOpen}>
          <span className="story-bar__kicker">{lang === 'no' ? 'Fortellingen' : 'The story'}</span>
          <span className="story-bar__title">
            {currentChapter ? `${currentChapter.roman}. ${tx(currentChapter.title, lang)}` : lang === 'no' ? 'Kapitlene' : 'The chapters'}
            {currentSub ? <span className="story-bar__sub"> — {currentSub.key} {tx(currentSub.title, lang)}</span> : null}
          </span>
          <span className="story-bar__caret" aria-hidden="true">{listOpen ? '▴' : '▾'}</span>
        </button>
        {listOpen && (
          <ol className="story-bar__list">
            {chapters.map((c) => (
              <li key={c.num} className={c.num === chNum ? 'is-current' : ''}>
                <button type="button" onClick={() => pick(chapterIndex(c.num))}>
                  <span className="story-nav__roman">{c.roman}</span> {tx(c.title, lang)}
                </button>
                {c.num === chNum && c.subs.length > 1 && (
                  <ol className="story-bar__subs">
                    {c.subs.map((sb) => (
                      <li key={sb.key} className={sb.key === subKey ? 'is-current' : ''}>
                        <button type="button" onClick={() => pick(subIndex(sb.key))} disabled={subIndex(sb.key) < 0}>{sb.key} {tx(sb.title, lang)}</button>
                      </li>
                    ))}
                  </ol>
                )}
              </li>
            ))}
          </ol>
        )}
        {next && (
          <button type="button" className="story-bar__next" onClick={() => pick(next.index)}>
            {nextLabel}: {next.label} →
          </button>
        )}
      </nav>
    );
  }

  return (
    <nav className="story-nav" aria-label={lang === 'no' ? 'Fortellingen' : 'The story'} onPointerDown={stop}>
      <p className="story-nav__kicker mono">{lang === 'no' ? 'Fortellingen' : 'The story'}</p>
      <ol className="story-nav__chapters">
        {chapters.map((c) => {
          const isCurrent = c.num === chNum;
          const isPast = chNum != null && c.num < chNum;
          return (
            <li key={c.num} className={`story-nav__chapter ${isCurrent ? 'is-current' : ''} ${isPast ? 'is-past' : ''}`}>
              <button type="button" onClick={() => go(chapterIndex(c.num))} aria-current={isCurrent ? 'step' : undefined}>
                <span className="story-nav__roman mono">{c.roman}</span>
                <span className="story-nav__title">{tx(c.title, lang)}</span>
              </button>
              {isCurrent && (
                <>
                  {c.intro && <p className="story-nav__intro">{tx(c.intro, lang)}</p>}
                  {c.subs.length > 1 && (
                    <ol className="story-nav__subs mono">
                      {c.subs.map((s) => (
                        <li key={s.key} className={s.key === subKey ? 'is-current' : ''}>
                          <button type="button" onClick={() => go(subIndex(s.key))} disabled={subIndex(s.key) < 0}>
                            {s.key} {tx(s.title, lang)}
                          </button>
                        </li>
                      ))}
                    </ol>
                  )}
                </>
              )}
            </li>
          );
        })}
      </ol>
      {next && (
        <button type="button" className="story-nav__next mono" onClick={() => go(next.index)}>
          {nextLabel}: {next.label} →
        </button>
      )}
    </nav>
  );
}
