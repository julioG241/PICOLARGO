# Pico Largo: sitio web

Sitio de Pico Largo (manzana deshidratada, Cd. Guerrero, Chihuahua) en español (`/`) y en inglés (`/en/`), con su catálogo (`/catalogo/` y `/en/catalog/`).

## Cambiar textos, productos o datos de contacto

No edites ningún `index.html` de esas carpetas: se generan solos. Edita:

| Archivo | Qué contiene |
|---|---|
| `src/textos.json` | Todos los textos en español e inglés, correo, teléfono y redes sociales |
| `src/productos.json` | Productos de la página de inicio: medidas, humedad y usos |
| `src/catalogo.json` | Catálogo: categorías, productos, ingredientes, presentaciones y fotos |
| `src/inicio.html`, `src/catalogo.html`, `src/partes/` | Estructura de las páginas; cabecera y pie compartidos |
| `styles.css`, `script.js`, `formulario.js`, `catalogo.js`, `img/`, `fonts/` | Diseño, comportamiento, fotos y tipografías |

Después ejecuta `node src/build.mjs` (no necesita instalar nada). Al publicar en `main`, GitHub también lo ejecuta.
Si falta una traducción, el comando se detiene y dice cuál.

### Agregar un producto al catálogo

1. Guarda la foto (fondo blanco, unos 900 px de ancho) en `img/catalogo/`.
2. En `src/catalogo.json` copia un producto de la misma categoría y cambia `id` (único, sin espacios ni acentos), `foto`, `ancho`, `alto`, `nombre` y `presentacion`. `detalle` es opcional.
3. Ejecuta `node src/build.mjs`.

Para tener el catálogo en PDF: botón **Imprimir o guardar en PDF** de la página.

## Formulario

Envía los mensajes por [Web3Forms](https://web3forms.com) al correo ligado a la clave `claveFormulario` de `src/textos.json`.
Para cambiar el correo de destino, crea una clave nueva en web3forms.com y reemplázala ahí.

## Publicar

Cada cambio en `main` se publica con GitHub Pages (`.github/workflows/pages.yml`).
Si el sitio cambia de dominio, actualiza `sitio.url` en `src/textos.json`.

## Licencias

- Tipografías Inter y Caveat Brush: SIL Open Font License 1.1 (licencias en `fonts/`).
- Ícono e ilustraciones: originales, hechos para este sitio.
- Fotos: con permiso de uso, según confirmó el responsable del sitio en diciembre de 2026. Vienen del catálogo y del sitio oficial de Pico Largo (picolargo.com); se retiraron las generadas con IA.
- Sellos de `img/sellos/`: marcas de sus organismos certificadores, tomadas del sitio oficial y sin modificar. Quita el sello si un certificado vence.

## Calendario 2027 (Inglés III, proyecto final)

Página aparte en `calendar/index.html`, publicada en `/calendar/`.
Para poner tu nombre y cumpleaños: botón **edit** en la página, o cambia `MY_NAME` y `MY_BIRTHDAY` al inicio del `<script>`.
