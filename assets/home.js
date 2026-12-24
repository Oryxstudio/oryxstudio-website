{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], {reduce} = ORYX, esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), small = matchMedia('(max-width:819px)');

/* ---------- Titelbild: Tuch und Ornament ---------- */
const hero = $('.hero'), cloth = new Cloth($('#cloth'), {word: 'maha', hem: .925, place: () => { const c = $('#cloth'); if (small.matches) { const gap = $('#h1').getBoundingClientRect().top - c.getBoundingClientRect().top - 84, H = c.clientHeight; return [.5, (72 + gap / 2) / H, .74, Math.max(90, gap) / H]; } const half = Math.min(.19, .32 * c.clientHeight / c.clientWidth); return [.975 - half, .43, .38, .64]; }});
const cloth2 = new Cloth($('#cloth2'), {word: 'taswir', hem: 2, t: 40, place: () => { const c = $('#cloth2'); if (small.matches) { const H = c.clientHeight, top = $('.shoots h2').getBoundingClientRect().top - c.getBoundingClientRect().top; return [.5, (top + 12) / 2 / H, .84, (top - 52) / H]; } return [.755, .5, .43, .6]; }});
let wrote = 0, wrote2 = 0, lastY = scrollY;
/* Zeilen der Überschrift steigen auf. Nur ganze Zeilen */
const lines = () => { const h = $('#h1'); if (reduce || h.dataset.lang === ORYX.lang) return; h.dataset.lang = ORYX.lang; const words = h.textContent.trim().split(/\s+/); h.innerHTML = words.map(w => `<span>${esc(w)}</span>`).join(' ');
  const rows = []; let top = null; [...h.children].forEach(s => { const y = s.offsetTop; if (top === null || Math.abs(y - top) > 8) { rows.push([]); top = y; } rows[rows.length - 1].push(s.textContent); });
  h.setAttribute('aria-label', words.join(' ')); h.innerHTML = rows.map((r, i) => `<span class="rise" style="--i:${i}" aria-hidden="true"><span>${esc(r.join(' '))}</span></span>`).join(''); };
let rw = innerWidth; addEventListener('resize', () => { if (innerWidth !== rw) { rw = innerWidth; const h = $('#h1'); if (h.dataset.lang) { h.textContent = h.getAttribute('aria-label'); h.removeAttribute('aria-label'); } } });

/* ---------- Vier Bereiche: jedes Ornament zeichnet sich beim Scrollen ---------- */
const panels = $$('.panel'), ink = new Ink($('#ink'), {word: 'huwiya', ghost: .06}); let cur = 0, prog = 0;
Ink.preload(panels.map(p => p.dataset.word));
ORYX.onFrame((dt, now) => {
  const hr = hero.getBoundingClientRect(), v = Math.abs(scrollY - lastY); lastY = scrollY;
  if (cloth.ready) wrote = Math.min(1, wrote + dt / 2.6);
  cloth.progress = 1 - Math.pow(1 - wrote, 1.8); cloth.g = Math.min(1, cloth.g + v * .0016); cloth.tick(dt, now);
  if (cloth2.vis && cloth2.canvas.getBoundingClientRect().top < innerHeight * .55) wrote2 = Math.min(1, wrote2 + dt / 2.4); cloth2.progress = 1 - Math.pow(1 - wrote2, 1.8); cloth2.tick(dt, now);
  if (hr.bottom > innerHeight * 1.5 || !panels.length) return;
  const vh = innerHeight, r = panels.map(p => p.getBoundingClientRect().top), line = small.matches ? .72 : .55; let a = 0; r.forEach((y, i) => { if (y < vh * line) a = i; });
  if (a !== cur) { prog = a > cur ? 0 : 1; cur = a; ink.set(panels[a].dataset.word); }
  const aim = clamp((vh * line - r[a]) / (vh * (small.matches ? .42 : .48))), next = r[a + 1] ?? 1e9;
  prog += (aim - prog) * (1 - Math.exp(-dt * 9)); ink.progress = prog; ink.fade = reduce ? 1 : clamp((next - vh * line) / (vh * .14));
});

document.addEventListener('oryx:lang', () => { const h = $('#h1'); h.removeAttribute('aria-label'); delete h.dataset.lang; if (document.fonts.status === 'loaded') lines(); else document.fonts.ready.then(lines); for (const c of [cloth, cloth2]) if (c.gl) c.draw(); });
}
