/** The copyright line: fixed just above the footer on the left, lying behind the page's own elements. */
export default function Copyright({ lang }) {
  return (
    <p className="copyright" aria-label="Copyright">
      {lang === 'no'
        ? '© 2026 Nova Lie. Alle rettigheter forbeholdt, alle sammentreff tilfeldige.'
        : '© 2026 Nova Lie. All rights reserved, all coincidences accidental.'}
    </p>
  );
}
