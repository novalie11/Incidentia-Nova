import { t, tx } from '../i18n.js';
import DraftingGrid from './DraftingGrid.jsx';
import ThemeButtons from './ThemeButtons.jsx';
import Copyright from './Copyright.jsx';

/** Interface 4 — shared scrollable layout for the four sub-pages. */
export default function SubPage({ content, lang, wide = false, className = '', titleLogo = null, titleExtra = null, children }) {
  return (
    <div className={`subpage ${className}`}>
      <ThemeButtons lang={lang} className="theme-btns--page" />
      <div className="subpage__grid" aria-hidden="true">
        <DraftingGrid variant="page" />
      </div>
      <Copyright lang={lang} />
      <div className={`subpage__inner ${wide ? 'subpage__inner--wide' : ''}`}>
        <a className="btn back-btn" href="#/spiral">
          {t('backToSpiral', lang)}
        </a>
        <header className="subpage__head">
          {content.kicker && <p className="kicker mono">{tx(content.kicker, lang)}</p>}
          <h1 className={`${content.titleSans ? 'subpage__title--sans' : ''} ${titleLogo || titleExtra ? 'subpage__title--logo' : ''}`}>
            {tx(content.title, lang)}
            {titleLogo && <img className="subpage__title-logo" src={titleLogo} alt="Nova Drew" data-art="" />}
            {titleExtra}
          </h1>
          {content.subtitle && <p className="subpage__subtitle">{tx(content.subtitle, lang)}</p>}
        </header>
        {children}
        <a className="btn back-btn back-btn--end" href="#/spiral">
          {t('backToSpiral', lang)}
        </a>
      </div>
    </div>
  );
}
