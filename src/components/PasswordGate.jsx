import { useState } from 'react';

/**
 * A simple password screen in front of the whole site, for the preview before the launch.
 * Switch it off on the launch day: set PASSWORD_GATE to false below (and remove the noindex line in index.html).
 *
 * Only the SHA-256 fingerprint of the password is stored here, not the password itself.
 * It keeps casual visitors out; it is not real security.
 */
export const PASSWORD_GATE = true;
const PASSWORD_SHA256 = 'a661ce0d48e3de2552db5f32297682a0160f84dd453d352cbdc30f1cdd30a2c6';
const KEY = 'incidentia-nova:preview-ok';

async function sha256(text) {
  const bytes = new TextEncoder().encode(text.trim().toLowerCase());
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function isUnlocked() {
  if (!PASSWORD_GATE) return true;
  try { return window.localStorage.getItem(KEY) === PASSWORD_SHA256; } catch { return false; }
}

export default function PasswordGate({ onUnlock }) {
  const [value, setValue] = useState('');
  const [wrong, setWrong] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    const h = await sha256(value);
    if (h === PASSWORD_SHA256) {
      try { window.localStorage.setItem(KEY, h); } catch { /* fine: asked again next time */ }
      onUnlock();
    } else {
      setWrong(true);
    }
  };
  return (
    <div className="pw-gate">
      <form className="pw-gate__box" onSubmit={submit}>
        <p className="pw-gate__title">INCIDENTIA NOVA</p>
        <p className="pw-gate__text">Forhåndsvisning – åpner 11. desember.<br />Preview – opens 11 December.</p>
        <label className="pw-gate__label">
          <span>Passord / Password</span>
          <input type="password" value={value} onChange={(e) => { setValue(e.target.value); setWrong(false); }} autoFocus autoComplete="current-password" />
        </label>
        {wrong && <p className="pw-gate__wrong">Feil passord / Wrong password</p>}
        <button type="submit" className="pw-gate__btn">Gå inn ★</button>
      </form>
    </div>
  );
}
