// Genera el inicio y el catálogo en español y en inglés a partir de:
//   inicio.html, catalogo.html  estructura de cada página
//   partes/                     cabecera y pie, compartidos
//   textos.json                 todos los textos en los dos idiomas y los datos de contacto
//   productos.json              productos de la portada, medidas y humedad
//   catalogo.json               categorías, fotos y presentaciones del catálogo
// Uso: node src/build.mjs
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const src = dirname(fileURLToPath(import.meta.url)), raiz = join(src, '..');
const leer = f => readFileSync(join(src, f), 'utf8');
// {{>nombre}} incluye partes/nombre.html
const plantilla = f => leer(f).replace(/\{\{>(\w+)\}\}\n?/g, (_, n) => leer(`partes/${n}.html`));
const plantillas = { inicio: plantilla('inicio.html'), catalogo: plantilla('catalogo.html') };
const { sitio, textos, mensajes } = JSON.parse(leer('textos.json'));
const productos = JSON.parse(leer('productos.json'));
const catalogo = JSON.parse(leer('catalogo.json'));

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Evita que una medida como "12 × 9 × 6 mm" o "5 %" se parta en dos renglones
const unir = s => s.replace(/ (×|mm\b|%|pulg\.|in\b(?=[ (]|$))/g, '\u00a0$1').replace(/× /g, '×\u00a0');
const json = o => JSON.stringify(o).replace(/</g, '\\u003c');

// Ilustraciones originales para los productos sin fotografía
const azar = n => { let s = n; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
function arte(tipo) {
  const r = azar(tipo.length * 977), f = n => n.toFixed(1);
  let d = '';
  if (tipo === 'polvo') {
    d = '<path d="M20 160C70 150 96 74 150 66c52-8 82 84 130 94Z"/>';
    for (let i = 0; i < 70; i++) { const x = 20 + r() * 260; d += `<circle cx="${f(x)}" cy="${f(163 + r() * 14)}" r="${f(.8 + r() * 1.8)}"/>`; }
  } else if (tipo === 'granillo') {
    for (let i = 0; i < 46; i++) {
      const fila = Math.floor(Math.sqrt(r()) * 6), x = 150 + (r() - .5) * (60 + fila * 38), y = 62 + fila * 19 + r() * 8;
      d += `<rect x="${f(x)}" y="${f(y)}" width="${f(15 + r() * 9)}" height="${f(9 + r() * 5)}" rx="3" transform="rotate(${f(r() * 180)} ${f(x + 9)} ${f(y + 6)})" opacity="${f(.55 + r() * .45)}"/>`;
    }
  } else if (tipo === 'chile') {
    d = '<path d="M84 74c4 62 62 98 140 92 6 0 6-6 1-8-46-12-74-40-82-92-3-20-58-18-59 8Z"/><path d="M112 58c-4-16 2-28 16-34" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round"/><path d="M82 72c4-20 58-26 64-4-12-6-20 4-30 2s-22 8-34 2Z" opacity=".55"/>';
  } else {
    // mango, piña y fresa
    d = '<path d="M22 122c-6-34 18-66 52-64 32 2 44 34 30 64-14 32-74 38-82 0Z"/><path d="M72 58c-2-16 8-28 30-30 0 18-10 30-30 30Z" opacity=".6"/>'
      + '<rect x="126" y="70" width="58" height="92" rx="29"/><path d="M155 74c-22-8-30-24-28-42 12 4 18 10 22 20-2-16 0-28 6-40 6 12 8 24 6 40 4-10 10-16 22-20 2 18-6 34-28 42Z" opacity=".6"/>'
      + '<path d="M244 162c-26-14-42-42-36-62 8-18 64-18 72 0 6 20-10 48-36 62Z"/><path d="M244 98c-14 0-24-6-28-16 10-4 18-2 24 4 0-8 2-14 8-18 2 8 2 12 0 18 6-6 14-8 24-4-4 10-14 16-28 16Z" opacity=".6"/>'
      + '<g fill="none" stroke="#1E1609" stroke-width="2.5" opacity=".55" stroke-linecap="round"><path d="M130 92l44 44M128 116l38 40M136 78l46 46M180 92l-44 44M182 116l-38 40M174 78l-46 46"/><path d="M226 112v5M244 112v5M262 112v5M235 126v5M253 126v5M244 140v5"/></g>';
  }
  return `<svg viewBox="0 0 300 180" aria-hidden="true" fill="currentColor">${d}</svg>`;
}

// Revisa que no falte ningún dato ni aviso antes de generar
for (const k of ['url', 'email', 'telefono', 'facebook', 'instagram', 'claveFormulario'])
  if (!sitio[k]) throw new Error(`Falta "sitio.${k}" en textos.json`);
if (!sitio.url.endsWith('/')) throw new Error('"sitio.url" debe terminar en /');
const avisos = ['sending', 'ok', 'invalid', 'required', 'email', 'offline', 'err', 'mail', 'subject', 'quote', 'cut', 'open', 'close'];
for (const l of ['es', 'en']) for (const k of avisos)
  if (!mensajes[l]?.[k]) throw new Error(`Falta el aviso "mensajes.${l}.${k}" en textos.json`);

const ids = [...productos, ...catalogo.flatMap(c => c.productos)].map(x => x.id);
const repetido = ids.find((x, i) => ids.indexOf(x) !== i);
if (repetido) throw new Error(`El producto "${repetido}" está repetido`);
for (const x of [...productos, ...catalogo.flatMap(c => c.productos)])
  if (x.foto && !existsSync(join(raiz, x.foto))) throw new Error(`No existe la foto ${x.foto} del producto ${x.id}`);

// Carpeta de cada página
const rutas = { inicio: { es: '', en: 'en/' }, catalogo: { es: 'catalogo/', en: 'en/catalog/' } };
const PORTADA = { inicio: 'img/golden.jpg', catalogo: 'img/catalogo/portada.webp' };

function pagina(nombre, lang) {
  const other = lang === 'es' ? 'en' : 'es', ruta = rutas[nombre][lang];
  const base = '../'.repeat(ruta.split('/').length - 1), enCatalogo = nombre === 'catalogo';
  const inicio = enCatalogo ? '../' : '';
  const t = k => { const v = textos[k]?.[lang]; if (!v) throw new Error(`Falta el texto "${k}" (${lang})`); return esc(v); };
  const p = (prod, k) => { const v = prod[k]?.[lang]; if (!v) throw new Error(`Falta "${k}" (${lang}) en el producto ${prod.id}`); return unir(esc(v)); };
  const dato = (o, k, id) => { const v = o[k]?.[lang]; if (!v) throw new Error(`Falta "${k}" (${lang}) en "${id}" de catalogo.json`); return unir(esc(v)); };
  const pedido = (c, x, l) => (c.cotizar?.[l] ?? '{}').replace('{}', x.nombre[l]);
  const urlEs = sitio.url + rutas[nombre].es, urlEn = sitio.url + rutas[nombre].en, url = sitio.url + ruta;
  const conTarjeta = productos.filter(x => x.tarjeta), conTabla = productos.filter(x => !x.sinTabla);

  const valores = {
    lang, base, other, url, urlEs, urlEn,
    titulo: t(enCatalogo ? 'cat.metaTitle' : 'meta.title'), descripcion: t(enCatalogo ? 'cat.metaDesc' : 'meta.desc'),
    raizSitio: sitio.url, inicio, portada: PORTADA[nombre], portadaAncho: 1224, portadaAlto: 805,
    hrefCatalogo: enCatalogo ? './' : lang === 'es' ? 'catalogo/' : 'catalog/', actual: enCatalogo ? ' aria-current="page"' : '',
    otherHref: base + rutas[nombre][other] || './',
    locale: lang === 'es' ? 'es_MX' : 'en_US',
    langName: lang === 'es' ? 'Español' : 'Inglés',
    redes: [['Facebook', sitio.facebook], ['Instagram', sitio.instagram]].map(([n, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${n}<span class="sr"> ${t('newtab')}</span></a>`).join(' '),
    clave: esc(sitio.claveFormulario), tel: sitio.telefono, email: sitio.email,
    mensajes: json(enCatalogo ? { open: mensajes[lang].open, close: mensajes[lang].close } : {
      ...mensajes[lang], emailTo: sitio.email,
      // id: [nombre que llega en el correo, nombre que se ve en la lista]
      catalogo: Object.fromEntries(catalogo.flatMap(c => c.productos.map(x => [x.id, [`Catálogo: ${pedido(c, x, 'es')}`, pedido(c, x, lang)]])))
    }),
    jsonld: enCatalogo ? '' : `<script type="application/ld+json">${json({
      '@context': 'https://schema.org', '@type': 'Organization', name: 'Pico Largo', legalName: 'Frutícola Pico Largo', url: sitio.url,
      image: sitio.url + 'img/compartir.jpg', description: textos['meta.desc'][lang], email: sitio.email, telephone: sitio.telefono, sameAs: [sitio.facebook, sitio.instagram],
      address: { '@type': 'PostalAddress', streetAddress: 'Carretera Gran Visión, km 1.3', postalCode: '31680', addressLocality: 'Ciudad Guerrero', addressRegion: 'Chihuahua', addressCountry: 'MX' }
    })}</script>\n`,
    tarjetas: conTarjeta.map(x => `        <button class="tile tile--${x.tarjeta}${x.arte ? ' tile--' + x.arte : ''}" type="button" data-open="d-${x.id}" aria-haspopup="dialog">
          <span class="tile__text"><span class="tile__name">${p(x, 'nombre')}</span><span class="tile__short">${p(x, 'corto')}</span><span class="tile__more">${t('products.more')}</span></span>
          ${x.foto ? `<img src="${base}${x.foto}" alt="${p(x, 'alt')}" width="${x.ancho}" height="${x.alto}" loading="lazy">` : arte(x.arte)}
        </button>`).join('\n'),
    tabla: conTabla.map(x => `          <tr><th scope="row">${p(x, 'nombre')}</th><td data-l="${t('compare.cut')}">${p(x, 'corte')}</td><td data-l="${t('compare.moisture')}">${p(x, 'humedad')}</td><td data-l="${t('compare.weight')}">${p(x, 'peso')}</td><td><a class="link" href="#contacto" data-quote="${x.id}">${t('compare.quote')}<span class="sr">: ${p(x, 'nombre')}</span></a></td></tr>`).join('\n'),
    opciones: productos.map(x => `              <option value="${esc(x.nombre.es)}" data-id="${x.id}">${p(x, 'nombre')}</option>`).join('\n'),
    dialogos: conTarjeta.map(x => `<dialog class="modal" id="d-${x.id}" aria-labelledby="t-${x.id}">
  <button class="modal__close" type="button" data-close aria-label="${t('modal.close')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
  ${x.foto ? `<img src="${base}${x.foto}" alt="" width="${x.ancho}" height="${x.alto}" loading="lazy">` : ''}
  <div class="modal__body">
    <h2 id="t-${x.id}">${p(x, 'nombre')}</h2>
    <p>${p(x, 'desc')}</p>
    ${x.sinTabla ? '' : `<dl><div><dt>${t('compare.cut')}</dt><dd>${p(x, 'corte')}</dd></div><div><dt>${t('compare.moisture')}</dt><dd>${p(x, 'humedad')}</dd></div><div><dt>${t('compare.weight')}</dt><dd>${p(x, 'peso')}</dd></div><div><dt>${t('compare.use')}</dt><dd>${p(x, 'uso')}</dd></div></dl>
    <p class="hint">${t('modal.sulfite')}${x.extra ? ' ' + p(x, 'extra') : ''}</p>`}
    <a href="#contacto" class="btn btn--block" data-quote="${x.id}">${t('hero.cta')}</a>
    ${x.verCatalogo ? `<p class="modal__more"><a class="link" href="${lang === 'es' ? 'catalogo/' : 'catalog/'}#mango">${t('products.catalog')}</a></p>` : ''}
  </div>
</dialog>`).join('\n'),
    categorias: catalogo.map(c => `      <li><a href="#${c.id}">${dato(c, 'nombre', c.id)}</a></li>`).join('\n'),
    secciones: catalogo.map((c, i) => `  <section class="section catsec${i % 2 ? '' : ' section--warm'}" id="${c.id}">
    <div class="wrap">
      <div class="head">
        <h2>${dato(c, 'nombre', c.id)}</h2>
        <p>${dato(c, 'intro', c.id)}</p>
      </div>
      <ul class="cards cards--${c.productos.length}">
${c.productos.map(x => `        <li class="card" id="${x.id}">
          <div class="card__photo"><img src="${base}${x.foto}" alt="${dato(x, 'nombre', x.id)}" width="${x.ancho}" height="${x.alto}"${i ? ' loading="lazy"' : ''}></div>
          <h3>${dato(x, 'nombre', x.id)}</h3>
          ${x.detalle ? `<p>${dato(x, 'detalle', x.id)}</p>` : ''}
          <p class="card__size">${dato(x, 'presentacion', x.id)}</p>
          <a class="link" href="${inicio}?producto=${x.id}#contacto">${t('cat.quote')}<span class="sr">: ${esc(pedido(c, x, lang))}</span></a>
        </li>`).join('\n')}
      </ul>
    </div>
  </section>`).join('\n\n')
  };

  const html = plantillas[nombre].replace(/\{\{(t:)?([\w.]+)\}\}/g, (_, esTexto, k) => {
    if (esTexto) return t(k);
    if (!(k in valores)) throw new Error(`La plantilla usa {{${k}}}, que no existe`);
    return valores[k];
  });
  return html.replace(/[ \t]+$/gm, '').replace(/\n\n(?=\s*<(?:p class="card|a class="link"|\/div>))/g, '\n').replace(/\n{3,}/g, '\n\n').replace('<!doctype html>', '<!doctype html>\n<!-- Archivo generado: edita src/ y ejecuta "node src/build.mjs" -->');
}

for (const [nombre, r] of Object.entries(rutas)) for (const lang of ['es', 'en']) {
  mkdirSync(join(raiz, r[lang]), { recursive: true });
  writeFileSync(join(raiz, r[lang], 'index.html'), pagina(nombre, lang));
  console.log(`Listo: ${r[lang]}index.html`);
}
