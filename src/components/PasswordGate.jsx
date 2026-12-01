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

/* Plain-JS SHA-256, used when the browser's own one is missing (it is switched off on plain http:// pages). */
function sha256Plain(bytes) {
  const K = [];
  const H = [];
  const isPrime = (n) => { for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
  const frac = (x) => ((x - Math.floor(x)) * 4294967296) | 0;
  for (let n = 2, c = 0; c < 64; n++) if (isPrime(n)) { if (c < 8) H[c] = frac(Math.pow(n, 1 / 2)); K[c++] = frac(Math.pow(n, 1 / 3)); }
  const len = bytes.length;
  const total = Math.ceil((len + 9) / 64) * 64;
  const m = new Uint8Array(total);
  m.set(bytes); m[len] = 0x80;
  const bits = len * 8;
  m[total - 4] = (bits >>> 24) & 255; m[total - 3] = (bits >>> 16) & 255; m[total - 2] = (bits >>> 8) & 255; m[total - 1] = bits & 255;
  const w = new Array(64);
  const rot = (x, n) => (x >>> n) | (x << (32 - n));
  for (let i = 0; i < total; i += 64) {
    for (let t = 0; t < 16; t++) w[t] = (m[i + 4 * t] << 24) | (m[i + 4 * t + 1] << 16) | (m[i + 4 * t + 2] << 8) | m[i + 4 * t + 3];
    for (let t = 16; t < 64; t++) {
      const s0 = rot(w[t - 15], 7) ^ rot(w[t - 15], 18) ^ (w[t - 15] >>> 3);
      const s1 = rot(w[t - 2], 17) ^ rot(w[t - 2], 19) ^ (w[t - 2] >>> 10);
      w[t] = (w[t - 16] + s0 + w[t - 7] + s1) | 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let t = 0; t < 64; t++) {
      const t1 = (h + (rot(e, 6) ^ rot(e, 11) ^ rot(e, 25)) + ((e & f) ^ (~e & g)) + K[t] + w[t]) | 0;
      const t2 = ((rot(a, 2) ^ rot(a, 13) ^ rot(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
    H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
  }
  return H.map((x) => (x >>> 0).toString(16).padStart(8, '0')).join('');
}

async function sha256(text) {
  const bytes = new TextEncoder().encode(text.trim().toLowerCase());
  if (window.crypto && window.crypto.subtle) {
    try {
      const hash = await window.crypto.subtle.digest('SHA-256', bytes);
      return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
    } catch { /* fall through */ }
  }
  return sha256Plain(bytes);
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
