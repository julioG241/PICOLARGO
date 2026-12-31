// Página de catálogo. Usa $ y $$ de script.js.

// Marca en la barra la categoría que se está viendo
const barra = $('#categorias ul'), enlaces = $$('a', barra), grupos = enlaces.map(a => $(a.hash));
let activa = null, pendiente = false;
function ubicar() {
  pendiente = false;
  const linea = barra.getBoundingClientRect().bottom + 90;
  const i = grupos.findLastIndex(g => g.getBoundingClientRect().top <= linea), nueva = enlaces[i] || null;
  if (nueva === activa) return;
  activa?.removeAttribute('aria-current');
  activa = nueva;
  if (!activa) return;
  activa.setAttribute('aria-current', 'true');
  barra.scrollTo({ left: activa.offsetLeft - (barra.clientWidth - activa.offsetWidth) / 2 });
}
addEventListener('scroll', () => { if (!pendiente) { pendiente = true; requestAnimationFrame(ubicar); } }, { passive: true });
addEventListener('resize', ubicar);
ubicar();

// Imprimir: primero termina de cargar todas las fotos
const fotos = $$('img[loading=lazy]');
const cargar = () => fotos.forEach(f => { f.loading = 'eager'; });
addEventListener('beforeprint', cargar);
$('#imprimir').addEventListener('click', async e => {
  const boton = e.currentTarget;
  boton.setAttribute('aria-disabled', 'true');
  cargar();
  await Promise.race([Promise.allSettled(fotos.map(f => f.decode())), new Promise(r => setTimeout(r, 8000))]);
  boton.removeAttribute('aria-disabled');
  print();
});
