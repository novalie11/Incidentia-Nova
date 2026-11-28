import { t } from '../i18n.js';

/** NO / EN switch. `size="lg"` is the prominent version used in the inspector. */
export default function LangToggle({ lang, setLang, size = 'sm' }) {
  return (
    <div className={`lang-toggle lang-toggle--${size}`} role="group" aria-label={t('language', lang)}>
      {['no', 'en'].map((code) => (
        <button
          key={code}
          type="button"
          aria-pressed={lang === code}
          className={lang === code ? 'is-active' : ''}
          onClick={() => setLang(code)}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
