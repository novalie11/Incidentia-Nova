import { useState } from 'react';
import { sendToNova } from './ContactForm.jsx';
import LangToggle from './LangToggle.jsx';
import novaDrewLogo from '../../content/spiral/05 rød - Design/nova drew.png?url';
import { useLang } from '../lib/hooks.js';

/* the password page's texts, one language at a time (NO / EN in the green bar at the bottom) */
const T = {
  intro: { no: 'Forhåndsvisning – åpner 11. desember.', en: 'Preview – opens 11 December.' },
  password: { no: 'Passord', en: 'Password' },
  wrong: { no: 'Feil passord', en: 'Wrong password' },
  enter: { no: 'Gå inn ★', en: 'Enter ★' },
  ask: { no: 'Har du ikke passord? Be om det her →', en: 'No password? Ask for it here →' },
  askIntro: { no: 'Skriv navnet ditt og hvordan jeg kan nå deg, så sender jeg deg passordet.', en: 'Write your name and how I can reach you, and I will send you the password.' },
  name: { no: 'Navn', en: 'Name' },
  contact: { no: 'Mobil, e-post eller annet', en: 'Phone, e-mail or other' },
  message: { no: 'Melding (valgfritt)', en: 'Message (optional)' },
  send: { no: 'Be om passord', en: 'Ask for the password' },
  sending: { no: 'Sender …', en: 'Sending …' },
  sent: { no: 'Takk! Forespørselen er sendt. Du får passordet så snart jeg har sett den.', en: 'Thank you! The request has been sent. You will get the password as soon as I have seen it.' },
  fail: { no: 'Forespørselen kom ikke fram. Prøv igjen litt senere.', en: 'The request did not get through. Please try again later.' },
};

/**
 * A simple password screen in front of the whole site, for the preview before the launch.
 * Switch it off on the launch day: set PASSWORD_GATE to false below (and remove the noindex line in index.html).
 *
 * Only the SHA-256 fingerprint of the password is stored here, not the password itself.
 * It keeps casual visitors out; it is not real security.
 */
export const PASSWORD_GATE = true;
const PASSWORD_SHA256 = 'ec326a9c971e16f7548fd5b9462f881be9042f1d36cc9b5d228d36ed5f1d68a7';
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
  const [lang, setLang] = useLang();
  const L = (k) => T[k][lang];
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
        <h1 className="pw-gate__title"><img className="pw-gate__logo" src={novaDrewLogo} alt="Incidentia Nova" /></h1>
        <p className="pw-gate__text">{L('intro')}</p>
        <label className="pw-gate__label">
          <span>{L('password')}</span>
          <input type="password" value={value} onChange={(e) => { setValue(e.target.value); setWrong(false); }} autoFocus autoComplete="current-password" />
        </label>
        {wrong && <p className="pw-gate__wrong">{L('wrong')}</p>}
        <button type="submit" className="pw-gate__btn">{L('enter')}</button>
      </form>
      <PasswordRequest L={L} />
      <footer className="footer pw-gate__footer">
        <span />
        <div className="footer__right"><LangToggle lang={lang} setLang={setLang} /></div>
      </footer>
    </div>
  );
}

/**
 * «Be om passord»: a small sign-up form under the password field.
 * The name and a way to reach the person (mobile, e-mail or something else) go to Nova's e-mail,
 * so she knows who asks and can send them the password herself.
 */
function PasswordRequest({ L }) {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState(null); // null | 'sending' | 'sent' | 'fail'
  const onSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    if (data.botcheck) return; // a robot filled in the hidden field
    delete data.botcheck;
    setStatus('sending');
    const ok = await sendToNova(
      { 'Navn': data.name, 'Kontakt': data.contact, 'Melding': data.message || '–' },
      `Forespørsel om passord: ${data.name}`,
    );
    setStatus(ok ? 'sent' : 'fail');
    if (ok) form.reset();
  };
  if (status === 'sent') {
    return (
      <p className="pw-gate__box pw-req__done">
        {L('sent')}
      </p>
    );
  }
  if (!open) {
    return (
      <div className="pw-gate__box pw-req">
        <button type="button" className="pw-req__toggle" onClick={() => setOpen(true)}>
          {L('ask')}
        </button>
      </div>
    );
  }
  return (
    <form className="pw-gate__box pw-req pw-req--open" onSubmit={onSubmit}>
      <p className="pw-gate__text">
        {L('askIntro')}
      </p>
      <label className="pw-gate__label">
        <span>{L('name')}</span>
        <input type="text" name="name" required maxLength={120} autoComplete="name" autoFocus />
      </label>
      <label className="pw-gate__label">
        <span>{L('contact')}</span>
        <input type="text" name="contact" required maxLength={200} autoComplete="email" />
      </label>
      <label className="pw-gate__label">
        <span>{L('message')}</span>
        <textarea name="message" rows={3} maxLength={2000} />
      </label>
      <input type="checkbox" name="botcheck" className="contact-form__trap" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <button type="submit" className="pw-gate__btn pw-req__btn" disabled={status === 'sending'}>
        {L(status === 'sending' ? 'sending' : 'send')}
      </button>
      {status === 'fail' && <p className="pw-gate__wrong">{L('fail')}</p>}
    </form>
  );
}
