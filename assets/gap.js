/* Studie: Land auf der Karte und Zeile in der Liste heben sich gegenseitig hervor */
{
const all = [...document.querySelectorAll('.gapmap [data-c]')];
const mark = c => { document.querySelector('.gapmap').classList.toggle('on', !!c); all.forEach(e => e.classList.toggle('hot', e.dataset.c === c)); };
all.forEach(e => { e.addEventListener('pointerenter', () => mark(e.dataset.c)); e.addEventListener('pointerleave', () => mark()); });
}
