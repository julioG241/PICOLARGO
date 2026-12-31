// Pico Largo. Los textos vienen de la página (#msg), generados desde src/textos.json.
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const MSG = JSON.parse($('#msg').textContent);

// Cambio de idioma: conserva la sección que se está viendo
const secciones = $$('main section[id]');
$$('a[hreflang]').forEach(a => a.addEventListener('click', () => {
  const actual = secciones.filter(s => s.getBoundingClientRect().top <= innerHeight / 2).pop();
  a.hash = actual && actual.id !== 'inicio' ? actual.id : '';
  guardar();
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

// Cotizar un producto: lo elige en el formulario y propone el mensaje
const form = $('#form'), estado = $('#status'), enviar = $('#submit');
const producto = $('#f-product'), mensaje = $('#f-msg');
let sugerido = '';
form.noValidate = true; // sin JavaScript valida el navegador; con él, los avisos de abajo
$$('[data-quote]').forEach(a => a.addEventListener('click', () => {
  a.closest('dialog')?.close();
  const op = $(`option[data-id="${a.dataset.quote}"]`, producto);
  op.selected = true;
  // Solo reemplaza el mensaje si está vacío o si lo escribió la página
  if (!mensaje.value.trim() || mensaje.value === sugerido) {
    mensaje.value = sugerido = MSG.quote + op.textContent + '.';
    marcar(mensaje, '');
  }
  estado.textContent = '';
}));

// Si cambia el producto en la lista, el mensaje propuesto cambia también
producto.addEventListener('change', () => {
  if (!sugerido || mensaje.value !== sugerido) return;
  const op = producto.selectedOptions[0];
  mensaje.value = sugerido = op.dataset.id ? MSG.quote + op.textContent + '.' : '';
});

// Borrador: el mensaje sobrevive a un cambio de idioma o a un envío fallido (solo en esta pestaña)
const campos = $$('.field input, .field select, .field textarea', form);
function guardar() {
  try {
    sessionStorage.setItem('borrador', JSON.stringify({
      ...Object.fromEntries(campos.map(c => [c.id, c.value])), sugerido: !!sugerido && mensaje.value === sugerido
    }));
  } catch { /* almacenamiento bloqueado */ }
}
function olvidar() { try { sessionStorage.removeItem('borrador'); } catch { /* idem */ } }
try {
  const b = JSON.parse(sessionStorage.getItem('borrador') || '{}');
  campos.forEach(c => { if (b[c.id]) c.value = b[c.id]; });
  // Si el mensaje lo propuso la página, se vuelve a escribir en el idioma actual
  if (b.sugerido) mensaje.value = sugerido = MSG.quote + producto.selectedOptions[0].textContent + '.';
} catch { /* borrador ilegible */ }

// Validación
function marcar(c, error) {
  const e = document.getElementById('e-' + c.id.slice(2));
  c.setAttribute('aria-invalid', error ? 'true' : 'false');
  if (e) e.textContent = error;
}
// Quita espacios y caracteres invisibles que se cuelan al pegar
const limpio = v => v.replace(/[\u200b-\u200d\u2060\ufeff]+$|^[\u200b-\u200d\u2060\ufeff]+/g, '').trim();
const CORREO = /^[^\s@,;<>()"]+@([\p{L}\p{N}]([\p{L}\p{N}-]*[\p{L}\p{N}])?\.)+\p{L}[\p{L}\p{N}-]*[\p{L}\p{N}]$/u;
function revisar(c) {
  const v = limpio(c.value);
  const error = !v ? MSG.required : c.type === 'email' && (!CORREO.test(v) || v.includes('..')) ? MSG.email : '';
  marcar(c, error);
  return !error;
}
const obligatorios = campos.filter(c => c.required);
obligatorios.forEach(c => c.addEventListener('input', () => {
  if (c.getAttribute('aria-invalid') !== 'true') return;
  revisar(c);
  if (!$('[aria-invalid=true]', form) && estado.textContent === MSG.invalid) avisar('', '');
}));

function avisar(clase, texto, enlace) {
  estado.className = 'status ' + clase;
  estado.textContent = texto;
  if (enlace) {
    const a = document.createElement('a');
    a.href = enlace; a.textContent = MSG.mail;
    estado.append(' ', a, '.');
  }
}
let enviando = false;
function correo() {
  const cuerpo = campos.filter(c => c.value.trim())
    .map(c => `${form.querySelector(`label[for="${c.id}"]`).firstChild.textContent.trim()}: ${c.id === 'f-product' ? c.selectedOptions[0].textContent : c.value.trim()}`).join('\n');
  const letras = [...cuerpo], corto = letras.length > 1500 ? letras.slice(0, 1500).join('') + '…\n\n' + MSG.cut : cuerpo;
  return `mailto:${MSG.emailTo}?subject=${encodeURIComponent(MSG.subject)}&body=${encodeURIComponent(corto)}`;
}

form.addEventListener('submit', async e => {
  e.preventDefault();
  if (enviando) return;
  const malos = obligatorios.filter(c => !revisar(c));
  if (malos.length) { avisar('err', MSG.invalid); malos[0].focus(); return; }
  if (navigator.onLine === false) { avisar('err', MSG.offline); return; }

  const datos = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, limpio(v)]));
  if (datos.botcheck) return; // robot
  datos.replyto = datos.Correo;

  enviando = true; enviar.setAttribute('aria-disabled', 'true');
  avisar('', MSG.sending);
  const corte = new AbortController(), reloj = setTimeout(() => corte.abort(), 20000);
  try {
    const r = await fetch(form.action, {
      method: 'POST', signal: corte.signal,
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(datos)
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || j.success !== true) throw new Error(j.message || r.status);
    form.reset(); sugerido = ''; olvidar();
    avisar('ok', MSG.ok);
  } catch {
    guardar();
    avisar('err', MSG.err, correo());
  } finally {
    clearTimeout(reloj);
    enviando = false; enviar.removeAttribute('aria-disabled');
  }
});
