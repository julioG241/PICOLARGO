// Pico Largo. Los textos vienen de la página (#msg), generados desde src/textos.json.
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const MSG = JSON.parse($('#msg').textContent);

// Cambio de idioma: conserva la sección que se está viendo
const secciones = $$('main section[id]');
$$('a[hreflang]').forEach(a => a.addEventListener('click', () => {
  const actual = secciones.filter(s => s.getBoundingClientRect().top <= innerHeight / 2).pop();
  a.hash = actual && actual.id !== 'inicio' ? actual.id : '';
}));

// Menú móvil
const nav = $('#nav'), burger = $('#burger'), menu = $('#menu');
function abrirMenu(abierto) {
  nav.classList.toggle('open', abierto);
  document.documentElement.classList.toggle('menu-open', abierto);
  burger.setAttribute('aria-expanded', abierto);
  burger.setAttribute('aria-label', abierto ? MSG.close : MSG.open);
  if (abierto) $('a', menu).focus();
}
burger.addEventListener('click', () => abrirMenu(!nav.classList.contains('open')));
$$('a', nav).forEach(a => a.addEventListener('click', () => abrirMenu(false)));
addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) { abrirMenu(false); burger.focus(); }
});
nav.addEventListener('focusout', e => {
  if (e.relatedTarget && !nav.contains(e.relatedTarget)) abrirMenu(false);
});
matchMedia('(min-width:861px)').addEventListener('change', () => abrirMenu(false));

// Aparición suave al bajar
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  $$('.reveal').forEach(el => io.observe(el));
} else $$('.reveal').forEach(el => el.classList.add('in'));

// Detalle de producto
$$('[data-open]').forEach(b => b.addEventListener('click', () => document.getElementById(b.dataset.open).showModal()));
$$('dialog').forEach(d => {
  $('[data-close]', d).addEventListener('click', () => d.close());
  // Solo cierra si el clic empezó y terminó en el fondo (no al seleccionar texto)
  let fondo = false;
  d.addEventListener('pointerdown', e => { fondo = e.target === d; });
  d.addEventListener('click', e => { if (fondo && e.target === d) d.close(); });
});
