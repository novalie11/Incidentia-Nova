import { useState } from 'react';
import { tx } from '../i18n.js';

/**
 * Contact form instead of a visible e-mail address (robots can't collect it).
 * The messages go through Web3Forms (web3forms.com), which sends them on to Nova's e-mail.
 * Put the access key Web3Forms e-mails you in CONTACT_KEY below.
 */
export const CONTACT_KEY = '3b3f2d25-6765-49ce-9d9a-0b8cd529e49f'; // the Web3Forms access key (made to be public: it can only send to Nova)

const L = {
  name: { no: 'Navn', en: 'Name' },
  email: { no: 'Din e-post', en: 'Your e-mail' },
  message: { no: 'Melding', en: 'Message' },
  send: { no: 'Send', en: 'Send' },
  sending: { no: 'Sender …', en: 'Sending …' },
  sent: { no: 'Takk! Meldingen er sendt.', en: 'Thank you! The message has been sent.' },
  fail: { no: 'Meldingen kom ikke fram. Prøv igjen litt senere.', en: 'The message did not get through. Please try again later.' },
  off: { no: 'Skjemaet er ikke koblet til ennå.', en: 'The form is not connected yet.' },
};

/** Sends a form's fields to Nova's e-mail through Web3Forms. Returns true when it got through. */
export async function sendToNova(fields, subject) {
  if (!CONTACT_KEY) return false;
  try {
    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ ...fields, access_key: CONTACT_KEY, subject, from_name: 'Incidentia Nova' }),
    });
    const json = await res.json().catch(() => ({}));
    return res.ok && json.success !== false;
  } catch {
    return false;
  }
}

export default function ContactForm({ lang }) {
  const [status, setStatus] = useState(null); // null | 'sending' | 'sent' | 'fail' | 'off'
  const onSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    if (data.botcheck) return; // a robot filled in the hidden field
    if (!CONTACT_KEY) { setStatus('off'); return; }
    setStatus('sending');
    if (await sendToNova(data, 'Melding fra Incidentia Nova')) { setStatus('sent'); form.reset(); } else setStatus('fail');
  };
  if (status === 'sent') return <p className="contact-form__done">{tx(L.sent, lang)}</p>;
  return (
    <form className="contact-form" onSubmit={onSubmit}>
      <label>
        <span>{tx(L.name, lang)}</span>
        <input type="text" name="name" autoComplete="name" maxLength={120} />
      </label>
      <label>
        <span>{tx(L.email, lang)}</span>
        <input type="email" name="email" autoComplete="email" maxLength={200} />
      </label>
      <label>
        <span>{tx(L.message, lang)}</span>
        <textarea name="message" rows={5} required maxLength={5000} />
      </label>
      <input type="checkbox" name="botcheck" className="contact-form__trap" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <button type="submit" className="btn" disabled={status === 'sending'}>{tx(status === 'sending' ? L.sending : L.send, lang)}</button>
      {status === 'fail' && <p className="contact-form__note">{tx(L.fail, lang)}</p>}
      {status === 'off' && <p className="contact-form__note">{tx(L.off, lang)}</p>}
    </form>
  );
}
