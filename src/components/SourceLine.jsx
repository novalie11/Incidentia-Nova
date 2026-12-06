import { RichCredit } from '../lib/credit.jsx';

/** Year · source/credit · link — shown under blog, memorabilia and inspector items when the text file has them. */
export default function SourceLine({ year, credit, link, lang, className = '' }) {
  if (!year && !credit && !link) return null;
  const domain = link ? link.replace(/^https?:\/\/(www\.)?/, '').split('/')[0] : '';
  return (
    <span className={`source-line mono ${className}`}>
      {year && <span>{year}</span>}
      {credit && <span>{lang === 'no' ? 'Kilde' : 'Source'}: <RichCredit text={credit} /></span>}
      {link && (
        <a href={link} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>
          {credit ? domain : `${lang === 'no' ? 'Kilde' : 'Source'}: ${domain}`} ↗
        </a>
      )}
    </span>
  );
}
