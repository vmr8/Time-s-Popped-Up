# web-2000-vue-staging

This template should help get you started developing with Vue 3 in Vite.

## Recommended IDE Setup

[VS Code](https://code.visualstudio.com/) + [Vue (Official)](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur).

## Recommended Browser Setup

- Chromium-based browsers (Chrome, Edge, Brave, etc.):
  - [Vue.js devtools](https://chromewebstore.google.com/detail/vuejs-devtools/nhdogjmejiglipccpnnnanhbledajbpd)
  - [Turn on Custom Object Formatter in Chrome DevTools](http://bit.ly/object-formatters)
- Firefox:
  - [Vue.js devtools](https://addons.mozilla.org/en-US/firefox/addon/vue-js-devtools/)
  - [Turn on Custom Object Formatter in Firefox DevTools](https://fxdx.dev/firefox-devtools-custom-object-formatters/)

## Customize configuration

See [Vite Configuration Reference](https://vite.dev/config/).

## Project Setup

```sh
npm install
```

### Compile and Hot-Reload for Development

```sh
npm run dev
```

### Compile and Minify for Production

```sh
npm run build
```

## Firebase

Los mensajes y pop-ups son datos propios en `src/data/girlfriendMessages.json` y `src/data/popupCatalog.json`.

Con Firebase configurado, la aplicación guarda los eventos `popup_opened` y `popup_closed` en la colección `interactionEvents`. No registra el texto escrito por el visitante. La galería carga exclusivamente documentos ordenados por `order` desde `galleryImages`; cada documento contiene una URL pública de imagen. Si Firebase no está configurado, falla la conexión o la colección está vacía, se muestra un estado informativo y no se usan imágenes locales.

1. Registra una aplicación web en la configuración del proyecto Firebase.
2. Copia `.env.example` como `.env.local` y completa las variables con la configuración de la aplicación web. `.env.local` está excluido del repositorio.
3. En Authentication, habilita el proveedor **Anónimo**.
4. Crea documentos en `galleryImages` con `filename`, `alt`, `imageUrl` y `order`. Por ejemplo:

```json
{
  "filename": "Gordito en el portátil.jpg",
  "alt": "Gatito junto a un portátil, con el flash de una cámara antigua",
  "imageUrl": "https://example.com/gordito-en-el-portatil.jpg",
  "order": 0
}
```

5. Publica `firestore.rules` en las reglas de Firestore.

Las reglas permiten a usuarios anónimos leer la galería y crear solo eventos válidos; el cliente no puede leer esos eventos ni modificar la galería. Revisa las cuotas y habilita App Check antes de una publicación pública.
