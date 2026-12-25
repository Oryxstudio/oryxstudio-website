/* Versand an Mail (FormSubmit) und HubSpot. Die Kennwörter TERMIN: und GRATIS-DREH liest das Dashboard, bitte nicht ändern. */
/* Die Mail braucht oft fast eine Minute. Sobald einer der zwei Wege bestätigt, sieht der Besucher den Dank;
   keepalive lässt den anderen weiterlaufen, auch wenn die Seite geschlossen wird. HubSpot verwirft Felder, die im
   Formular dort fehlen, ohne Fehler. Deshalb steht die Art der Anfrage immer auch am Nachnamen, z. B. [GRATIS]. */
(() => {
const INBOX = 'hallo@oryxstudio.de', PORTAL = '149872944', FORM = '9cd9f881-2c7d-434b-8f05-aa601de1dc64';
const {t} = ORYX, mailOk = x => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(x.trim()), min = n => x => x.trim().length > n;
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
async function mail(payload) {
  const r = await fetch('https://formsubmit.co/ajax/' + INBOX, {method: 'POST', keepalive: true, headers: {'Content-Type': 'application/json', Accept: 'application/json'}, body: JSON.stringify(payload)}), j = await r.json().catch(() => ({}));
  if (!r.ok || j.success === false || j.success === 'false') throw 0;
}
async function hub(d, message, mark) {
  const p = d.name.trim().split(/\s+/), url = `https://api-eu1.hsforms.com/submissions/v3/integration/submit/${PORTAL}/${FORM}`, context = {pageUri: location.href, pageName: document.title};
  const post = fields => fetch(url, {method: 'POST', keepalive: true, headers: {'Content-Type': 'application/json'}, body: JSON.stringify({fields, context})});
  const base = [{name: 'firstname', value: p[0] || ''}, {name: 'lastname', value: (p.slice(1).join(' ') + (mark || '')).trim()}, {name: 'email', value: d.email}], phone = {name: 'phone', value: d.telefon || ''};
  let r = await post([...base, {name: 'company', value: d.geschaeft}, phone, {name: 'message', value: message}]);
  if (r.status === 400) { r = await post([...base, phone]); if (r.status === 400) r = await post(base); }
  if (!r.ok) throw 0;
}
const byMail = p => esc(`mailto:${INBOX}?subject=${encodeURIComponent(p._subject)}&body=${encodeURIComponent(Object.entries(p).filter(([k]) => k[0] !== '_').map(([k, v]) => k + ': ' + v).join('\n'))}`);
/* checks: [feldId, fehlerId, test, textSchluessel]; build(d) -> {payload, message, mark} */
ORYX.form = (f, checks, build, label, okName) => {
  const $ = id => document.getElementById(id), send = f.querySelector('.send'), fail = f.querySelector('.fail'), ok = f.querySelector('.okstate');
  checks.forEach(([id, e]) => $(id).addEventListener('input', () => { $(id).removeAttribute('aria-invalid'); $(e).textContent = ''; }));
  f.addEventListener('submit', async ev => {
    ev.preventDefault(); let first = null;
    checks.forEach(([id, e, test, k]) => { if (!test($(id).value)) { $(id).setAttribute('aria-invalid', 'true'); $(e).textContent = t(k); first = first || $(id); } });
    if (first) return first.focus();
    const fd = new FormData(f), d = Object.fromEntries(fd); if (d._honey) return; d.leistungen = fd.getAll('leistung').join(', ');
    fail.textContent = ''; send.disabled = true; send.textContent = t('sending'); const {payload, message, mark} = build(d);
    try {
      const m = mail(payload); await Promise.any([m, hub(d, message, mark)]);
      ok.querySelector('h3').textContent = t(okName).replace('%s', d.name.trim().split(' ')[0]); f.classList.add('done'); ok.focus({preventScroll: true}); ok.scrollIntoView({block: 'center'});
      /* HubSpot bestätigt nur Name und Mail. Diese Zeile sagt, wie weit der Rest ist */
      const p = ok.querySelector('[data-way]'); let end = 0; p.hidden = false;
      m.then(() => { end = 1; p.textContent = t('wayOk'); }, () => { end = 1; p.innerHTML = `${t('wayFail')} <a class="link" href="${byMail(payload)}">${t('wayMail')}</a>`; }); setTimeout(() => { if (!end) p.textContent = t('wayWait'); }, 60);
    } catch (e) {
      fail.innerHTML = `${t('fail')} <a href="${byMail(payload)}"><b>${INBOX}</b></a>`;
    } finally { send.disabled = false; send.textContent = t(label()); }
  });
};
Object.assign(ORYX, {mailOk, min, esc});
})();
