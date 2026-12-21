const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
}

export const isFirebaseConfigured = [
  firebaseConfig.apiKey,
  firebaseConfig.authDomain,
  firebaseConfig.projectId,
  firebaseConfig.appId
].every(Boolean)

let firebaseServicesPromise = null
let anonymousSignIn = null

async function getFirebaseServices() {
  if (!isFirebaseConfigured) return null

  firebaseServicesPromise ??= Promise.all([
    import('firebase/app'),
    import('firebase/auth'),
    import('firebase/firestore/lite')
  ])
    .then(([appSdk, authSdk, firestoreSdk]) => {
      const app = appSdk.getApps()[0] ?? appSdk.initializeApp(firebaseConfig)
      return {
        auth: authSdk.getAuth(app),
        firestore: firestoreSdk.getFirestore(app),
        authSdk,
        firestoreSdk
      }
    })
    .catch((error) => {
      firebaseServicesPromise = null
      throw error
    })

  return firebaseServicesPromise
}

async function ensureAnonymousUser(auth, signInAnonymously) {
  if (!auth) return null
  if (auth.currentUser) return auth.currentUser

  anonymousSignIn ??= signInAnonymously(auth)
    .then(({ user }) => user)
    .catch((error) => {
      anonymousSignIn = null
      throw error
    })

  return anonymousSignIn
}

export async function recordPopupEvent(eventType, popupTemplate) {
  if (!isFirebaseConfigured) return false

  try {
    const services = await getFirebaseServices()
    await ensureAnonymousUser(services.auth, services.authSdk.signInAnonymously)
    await services.firestoreSdk.addDoc(
      services.firestoreSdk.collection(services.firestore, 'interactionEvents'),
      {
      eventType,
      popupTemplate: String(popupTemplate).slice(0, 60),
        createdAt: services.firestoreSdk.serverTimestamp()
      }
    )
    return true
  } catch (error) {
    console.warn('No se pudo guardar el evento del pop-up en Firebase.', error)
    return false
  }
}

export async function loadGalleryImages() {
  if (!isFirebaseConfigured) return null

  try {
    const services = await getFirebaseServices()
    await ensureAnonymousUser(services.auth, services.authSdk.signInAnonymously)
    const galleryQuery = services.firestoreSdk.query(
      services.firestoreSdk.collection(services.firestore, 'galleryImages'),
      services.firestoreSdk.orderBy('order', 'asc')
    )
    const snapshot = await services.firestoreSdk.getDocs(galleryQuery)
    const images = snapshot.docs.map((document) => {
      const photo = document.data()
      if (!photo.filename || !photo.alt || !photo.imageUrl) return null
      try {
        const imageUrl = new URL(photo.imageUrl)
        if (!['http:', 'https:'].includes(imageUrl.protocol)) return null
        return {
          filename: photo.filename,
          alt: photo.alt,
          src: imageUrl.href
        }
      } catch {
        return null
      }
    })

    return images.filter(Boolean)
  } catch (error) {
    console.warn('No se pudo leer la galería de Firebase; se usarán las fotos locales.', error)
    return null
  }
}