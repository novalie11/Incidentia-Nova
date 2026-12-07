import { useTheme } from '../lib/darkMode.js';
import moonIcon from '../assets/theme-moon.png';
import starIcon from '../assets/theme-star.png';
import Compass from './Compass.jsx';

/** Light and dark, hidden by the mathematics in the top right corner: the moon for dark, the star for light. */
export default function ThemeButtons({ lang, className = '' }) {
  const [dark, setDark] = useTheme();
  const no = lang === 'no';
  return (
    <div className={`theme-btns ${className}`} role="group" aria-label={no ? 'Lys eller mørk' : 'Light or dark'}>
      <button type="button" className={dark ? 'is-on' : ''} aria-pressed={dark} onClick={() => setDark(true)} title={no ? 'Mørk modus' : 'Dark mode'} aria-label={no ? 'Mørk modus' : 'Dark mode'}>
        <img src={moonIcon} alt="" data-art="" />
      </button>
      <button type="button" className={!dark ? 'is-on' : ''} aria-pressed={!dark} onClick={() => setDark(false)} title={no ? 'Lys modus' : 'Light mode'} aria-label={no ? 'Lys modus' : 'Light mode'}>
        <img src={starIcon} alt="" data-art="" />
      </button>
      <Compass lang={lang} />
    </div>
  );
}
