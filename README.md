# Time's Popped Up

This template should help get you started developing with Vue 3 in Vite.

## Obra de net.art

Obra interactiva creada con Vue 3 y Vite para explorar cómo la sobrecarga de estímulos digitales desvía la atención. Un escritorio inspirado en Windows 2000, una conversación de Messenger y anuncios absurdos invaden la pantalla; las respuestas del visitante generan oleadas de pop-ups y convierten el intento de cerrar ventanas en parte de la obra.

## Ejecutar

```sh
npm install
npm run dev
```

Para generar y probar la versión de producción:

```sh
npm run build
npm run preview
```

## Recorrido

- `/` inicia la secuencia de arranque, inicio de sesión y aviso de contenido.
- `/desktop` abre el escritorio.
- `/desktop/computer`, `/desktop/internet` y `/desktop/recycle-bin` abren sus ventanas correspondientes.
- `/desktop/pictures`, `/desktop/paint` y `/desktop/notepad` abren la galería, Paint y el Bloc de notas.

En Messenger, enviar una respuesta inicia una oleada de anuncios. Algunos pop-ups se resisten o se multiplican al intentar cerrarlos; cada tres cierres puede llegar otro mensaje de la novia. El modo seguro del menú Inicio permite quitar los pop-ups. Desde el menú Inicio también se pueden pausar y reanudar las animaciones; la elección se recuerda en el navegador y se respeta la preferencia de movimiento reducido del sistema.

## Datos y Firebase

Los mensajes están en `src/data/girlfriendMessages.json` y los anuncios y plantillas en `src/data/popupCatalog.json`. La aplicación registra aperturas y cierres anónimos en Firestore, en `interactionEvents`; no almacena el texto escrito por el visitante.

La galería lee documentos ordenados por `order` de la colección `galleryImages`. Cada documento lleva `filename`, `alt`, `imageUrl` y `order`. Las fotos se sirven desde Firebase Hosting en `public/assets`; `imageUrl` contiene la URL pública correspondiente. Las imágenes no se guardan en Firebase Storage.

Para conectar el proyecto localmente, copia `.env.example` a `.env.local` y completa `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID` y `VITE_FIREBASE_APP_ID` con los datos de la app web de Firebase. Habilita el proveedor **Anónimo** en Firebase Authentication. `.env.local` está excluido de Git.

Las reglas de Firestore están en `firestore.rules`: permiten leer la galería a usuarios autenticados anónimamente y crear eventos con campos limitados. El cliente no puede leer ni modificar los registros de interacción.

## Publicación

Firebase Hosting sirve el build de Vite desde `dist` y reescribe las rutas a `index.html` para Vue Router:

```sh
npm run build
firebase deploy --only hosting
```

El proyecto también conserva los datos y reglas para desplegar Firestore con Firebase CLI.
{
