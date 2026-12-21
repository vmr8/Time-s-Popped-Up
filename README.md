# Time's Popped Up

**[Abrir la obra en el navegador](https://time-s-popped-up.web.app/)** · https://time-s-popped-up.web.app/

> ¿En qué momento te ha importado más cerrar un anuncio que leer el mensaje que había debajo?

*Time's Popped Up* es una obra interactiva de **net.art** sobre la desconexión que podemos sentir incluso cuando estamos en línea. En un escritorio inspirado en Windows 2000, tu novia intenta hablar contigo por Messenger. Escribes una respuesta, el envío falla y una oleada de anuncios tapa la conversación. Mientras buscas la siguiente X, ella sigue escribiendo.

## Qué queremos transmitir

Nos interesa esa mezcla de distracción voluntaria e involuntaria que vivimos en Internet. A veces buscamos un rato de evasión. Otras veces basta con que algo parpadee o suene para que olvidemos qué estábamos haciendo.

En nuestra propuesta inicial, los anuncios ocultaban noticias sobre problemas reales del mundo. En la versión final llevamos esa idea a una situación más íntima. Al otro lado de la pantalla hay alguien que necesita que le prestes atención. Queríamos que pudieras sentir cómo se va perdiendo esa conexión, mensaje a mensaje.

Elegimos la estética familiar de los ordenadores de principios de los 2000 para que al principio apetezca explorar. Poco a poco, los colores, los sonidos y las ofertas absurdas empiezan a agobiar. Algunas ventanas esquivan el cursor y otras se multiplican cuando intentas cerrarlas. Con cada clic para recuperar el control puedes acabar dedicando todavía más atención a lo que te distrae. Esa contradicción es el centro de la obra.

## Cómo recorrer la web

1. Pulsa **Aceptar** en el inicio de sesión simulado y después **Entrar**. La experiencia incluye sonidos y muchas ventanas emergentes.
2. Abre **Internet Explorer** en el escritorio y espera a que se conecte Messenger.
3. Responde al primer mensaje. Intenta seguir la conversación mientras cierras los anuncios o los arrastras a la **Papelera de reciclaje**. Cada tres cierres de una misma oleada puede llegar otro mensaje.

Puedes explorar el escritorio a tu ritmo, dibujar en **Paint**, escribir en el **Bloc de notas** o abrir **Imágenes familiares**. Para empezar de nuevo, usa la opción de reinicio del menú **Inicio**.

**Controles de la experiencia.** Puedes silenciar el sonido desde la barra de tareas. En **Inicio** puedes pausar las animaciones o activar el **modo seguro** para retirar los anuncios actuales. El navegador recuerda tu preferencia de animación y tiene en cuenta el ajuste de movimiento reducido del sistema.

## Cómo funciona

La obra está desarrollada con Vue 3, Vite, Vue Router, Pinia, Bootstrap y CSS personalizado. Los sonidos se generan con la Web Audio API.

- **Conversación y anuncios.** [girlfriendMessages.json](src/data/girlfriendMessages.json) contiene el guion y [popupCatalog.json](src/data/popupCatalog.json) reúne los anuncios. La historia avanza con tus acciones. El contenido de lo que escribes no cambia el guion.
- **Galería.** Las cinco fotos familiares se sirven desde Firebase Hosting. La aplicación consulta sus datos en la colección `galleryImages` de Firestore y solicita diez imágenes aleatorias a [TheCatAPI](https://thecatapi.com/). Si alguna falla, intenta completar la colección con [CATAAS](https://cataas.com/).
- **Interacciones y privacidad.** Mediante autenticación anónima, la aplicación registra en `interactionEvents` el tipo de evento de apertura o cierre, la plantilla del anuncio y la fecha. Las respuestas de Messenger permanecen en la sesión y no se envían a Firestore. El Bloc de notas guarda su contenido en el navegador.

## Ejecutar en local

Usa Node.js 22.18 o posterior de la rama 22, o Node.js 24.12 en adelante. Desde la raíz del proyecto, ejecuta:

```sh
npm ci
npm run dev
```

Abre la dirección que muestra Vite en la terminal. La ruta `/` inicia la obra y `/desktop` abre directamente el escritorio. Las aplicaciones están en `/desktop/internet`, `/desktop/pictures`, `/desktop/paint`, `/desktop/notepad`, `/desktop/computer` y `/desktop/recycle-bin`.

### Conectar Firebase

Para cargar las fotos familiares y registrar interacciones en tu propia instancia, habilita la autenticación anónima y Firestore en Firebase. Crea un archivo `.env.local` en la raíz y completa estos valores con la configuración de tu aplicación web:

```dotenv
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_APP_ID=
```

Cada documento de `galleryImages` debe incluir `filename`, `alt`, `imageUrl` y `order`. Usa una URL pública para cada imagen. La galería ordena las fotos por `order` de menor a mayor. Consulta las [reglas de Firestore](firestore.rules) para configurar los permisos. Git excluye `.env.local`.

## Compilación y publicación

Para generar el contenido de `dist/` y probar la versión de producción en local, ejecuta:

```sh
npm run build
npm run preview
```

Para publicar la compilación en Firebase Hosting, comprueba el proyecto activo en Firebase CLI y ejecuta `firebase deploy --only hosting`. La [configuración de Hosting](firebase.json) redirige las rutas a `index.html` para que Vue Router gestione la navegación.
