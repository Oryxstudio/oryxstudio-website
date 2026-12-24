/* Kopf der Unterseiten: Tuch mit Ornament. Braucht <canvas id="cloth" data-word="name"> in .hero.short */
{
const el = document.getElementById('cloth'), h1 = document.getElementById('h1');
/* Handy: Ornament passt sich zwischen Logo und Überschrift ein */
const place = () => { if (innerWidth > 819) return [.75, .45, .4, .66]; const H = el.clientHeight, first = [...h1.parentElement.children].find(e => e.offsetHeight) || h1, gap = first.getBoundingClientRect().top - el.getBoundingClientRect().top - 84; return [.5, (72 + gap / 2) / H, .8, Math.max(90, gap) / H]; };
const c = new Cloth(el, {word: el.dataset.word, hem: .92, place}); let p = 0;
ORYX.onFrame((dt, now) => { if (c.ready) p = Math.min(1, p + dt / 2.4); c.progress = 1 - Math.pow(1 - p, 2); c.tick(dt, now); });
document.addEventListener('oryx:lang', () => c.gl && c.draw());
}
