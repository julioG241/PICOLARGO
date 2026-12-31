# Pico Largo: sitio web

Sitio de Pico Largo (manzana deshidratada, Cd. Guerrero, Chihuahua) en español (`/`) y en inglés (`/en/`).

## Cambiar textos, productos o datos de contacto

No edites `index.html` ni `en/index.html`: se generan solos. Edita:

| Archivo | Qué contiene |
|---|---|
| `src/textos.json` | Todos los textos en español e inglés, correo, teléfono y enlace del catálogo |
| `src/productos.json` | Productos, medidas, humedad y usos |
| `src/plantilla.html` | Estructura de la página |
| `styles.css`, `script.js`, `img/`, `fonts/` | Diseño, comportamiento, fotos y tipografías |

Después ejecuta `node src/build.mjs` (no necesita instalar nada). Al publicar en `main`, GitHub también lo ejecuta.
Si falta una traducción, el comando se detiene y dice cuál.

## Formulario

Envía los mensajes por [Web3Forms](https://web3forms.com) al correo ligado a la clave `claveFormulario` de `src/textos.json`.
Para cambiar el correo de destino, crea una clave nueva en web3forms.com y reemplázala ahí.

## Publicar

Cada cambio en `main` se publica con GitHub Pages (`.github/workflows/pages.yml`).
Si el sitio cambia de dominio, actualiza `sitio.url` en `src/textos.json`.

## Licencias

- Tipografías Inter y Caveat Brush: SIL Open Font License 1.1 (licencias en `fonts/`).
- Ícono e ilustraciones: originales, hechos para este sitio.

## Calendario 2027 (Inglés III, proyecto final)

Página aparte en `calendar/index.html`, publicada en `/calendar/`.
Para poner tu nombre y cumpleaños: botón **edit** en la página, o cambia `MY_NAME` y `MY_BIRTHDAY` al inicio del `<script>`.
