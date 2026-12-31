// Formulario de cotización (solo en la página de inicio). Usa $, $$ y MSG de script.js.

// Cotizar un producto: lo elige en el formulario y propone el mensaje
const form = $('#form'), estado = $('#status'), enviar = $('#submit');
const producto = $('#f-product'), mensaje = $('#f-msg');
let sugerido = '', pedido = '';

// Un producto del catálogo se agrega a la lista para que llegue en el mensaje
function agregarDelCatalogo(id) {
  if (!Object.hasOwn(MSG.catalogo, id)) return false;
  $('[data-catalogo]', producto)?.remove();
  const [valor, texto] = MSG.catalogo[id], op = new Option(texto, valor, false, true);
  op.dataset.id = op.dataset.catalogo = pedido = id;
  producto.options[0].after(op);
  producto.value = valor;
  return true;
}
function proponer() {
  // Solo reemplaza el mensaje si está vacío o si lo escribió la página
  if (mensaje.value.trim() && mensaje.value !== sugerido) return;
  mensaje.value = sugerido = MSG.quote + producto.selectedOptions[0].textContent + '.';
  marcar(mensaje, '');
}
form.noValidate = true; // sin JavaScript valida el navegador; con él, los avisos de abajo
$$('[data-quote]').forEach(a => a.addEventListener('click', () => {
  a.closest('dialog')?.close();
  $(`option[data-id="${a.dataset.quote}"]`, producto).selected = true;
  proponer();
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
      ...Object.fromEntries(campos.map(c => [c.id, c.value])), pedido, sugerido: !!sugerido && mensaje.value === sugerido
    }));
  } catch { /* almacenamiento bloqueado */ }
}
function olvidar() { try { sessionStorage.removeItem('borrador'); } catch { /* idem */ } }
try {
  const b = JSON.parse(sessionStorage.getItem('borrador') || '{}');
  if (b.pedido) agregarDelCatalogo(b.pedido);
  campos.forEach(c => { if (b[c.id]) c.value = b[c.id]; });
  // Si el mensaje lo propuso la página, se vuelve a escribir en el idioma actual
  if (b.sugerido) mensaje.value = sugerido = MSG.quote + producto.selectedOptions[0].textContent + '.';
} catch { /* borrador ilegible */ }
// Al salir al otro idioma o al catálogo, y al volver, no se pierde lo escrito
addEventListener('pagehide', guardar);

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
    form.reset(); sugerido = pedido = ''; olvidar();
    avisar('ok', MSG.ok);
  } catch {
    guardar();
    avisar('err', MSG.err, correo());
  } finally {
    clearTimeout(reloj);
    enviando = false; enviar.removeAttribute('aria-disabled');
  }
});

// Llegada desde el catálogo: /?producto=anillos-manzana#contacto
const llegada = new URLSearchParams(location.search).get('producto');
if (llegada && agregarDelCatalogo(llegada)) {
  proponer();
  history.replaceState(null, '', location.pathname + location.hash);
}
