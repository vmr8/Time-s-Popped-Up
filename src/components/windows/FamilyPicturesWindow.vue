<template>
  <div class="family-pictures">
    <div class="explorer-path"><i class="bi bi-folder-fill text-warning" aria-hidden="true"></i> C:\Documents and Settings\Usuario\Mis documentos\Imágenes familiares</div>
    <div class="explorer-view">
      <aside class="explorer-detail-pane">
        <h3>Imágenes familiares</h3>
        <i class="bi bi-images folder-detail-icon" aria-hidden="true"></i>
        <p>Fotos familiares y gatos de Internet.</p>
        <p>{{ photos.length }} imágenes</p>
        <p>
          Las fotos de Internet proceden de
          <a href="https://thecatapi.com/" target="_blank" rel="noopener noreferrer">TheCatAPI</a>
          y, si falta alguna, de
          <a href="https://cataas.com/" target="_blank" rel="noopener noreferrer">CATAAS</a>.
        </p>
      </aside>
      <div class="explorer-files">
        <p class="explorer-heading"><strong>Imágenes familiares</strong><span>{{ photos.length }} elementos</span></p>
        <p v-if="isLoading" class="app-status-bar" role="status">Cargando imágenes...</p>
        <p v-else-if="galleryMessage" class="app-status-bar" role="status">{{ galleryMessage }}</p>
        <div v-if="photos.length" class="cat-gallery" aria-label="Galería de imágenes familiares">
          <button
            v-for="(photo, index) in photos"
            :key="photo.src"
            class="cat-photo"
            type="button"
            :aria-label="`Abrir ${photo.filename}`"
            @click="openPhoto(index)"
          >
            <img :src="photo.src" :alt="photo.alt" loading="eager">
            <span class="cat-filename">{{ photo.filename }}</span>
          </button>
        </div>
      </div>
    </div>
    <dialog
      ref="photoViewer"
      class="photo-viewer"
      aria-labelledby="photo-viewer-caption"
      @cancel.prevent="closePhoto"
      @close="selectedPhotoIndex = -1"
      @keydown.esc.prevent="closePhoto"
      @keydown.left.prevent="showPreviousPhoto"
      @keydown.right.prevent="showNextPhoto"
    >
      <template v-if="selectedPhoto">
        <header class="photo-viewer-titlebar">
          <span>{{ selectedPhoto.filename }}</span>
          <button type="button" aria-label="Cerrar imagen" @click="closePhoto">×</button>
        </header>
        <figure>
          <img class="photo-viewer-image" :src="selectedPhoto.src" :alt="selectedPhoto.alt">
          <figcaption id="photo-viewer-caption">{{ selectedPhoto.filename }}</figcaption>
        </figure>
        <footer class="photo-viewer-footer">
          <button type="button" @click="showPreviousPhoto">◀ Anterior</button>
          <span>{{ selectedPhotoIndex + 1 }} / {{ photos.length }}</span>
          <button type="button" @click="showNextPhoto">Siguiente ▶</button>
        </footer>
      </template>
    </dialog>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, ref } from 'vue'
import { loadGalleryImages } from '../../firebase'

const photos = ref([])
const photoViewer = ref(null)
const selectedPhotoIndex = ref(-1)
const isLoading = ref(true)
const galleryMessage = ref('')
const selectedPhoto = computed(() => photos.value[selectedPhotoIndex.value] ?? null)

function checkPhoto(photo) {
  return new Promise(resolve => {
    const image = new Image()
    const timer = setTimeout(() => resolve(null), 8000)
    image.onload = image.onerror = () => {
      clearTimeout(timer)
      resolve(image.naturalWidth ? photo : null)
    }
    image.src = photo.src
  })
}

async function loadCatPhotos() {
  const count = 10
  const extra = []
  try {
    const response = await fetch('https://api.thecatapi.com/v1/images/search?limit=' + count, {
      signal: AbortSignal.timeout(6000)
    })
    if (!response.ok) throw new Error('HTTP ' + response.status)
    const cats = await response.json()
    const urls = new Set(cats.map(cat => cat?.url).filter(url =>
      typeof url === 'string' && url.startsWith('https://cdn2.thecatapi.com/images/')
    ))
    const results = await Promise.all([...urls].map((src, index) => checkPhoto({
      src,
      filename: 'Gato-' + src.split('/').pop(),
      alt: 'Gato de TheCatAPI, foto ' + (index + 1)
    })))
    extra.push(...results.filter(Boolean))
  } catch (error) {
    console.warn('No se pudo consultar TheCatAPI. Se usará CATAAS.', error)
  }

  // CATAAS devuelve una imagen aleatoria directamente, sin consultar un catálogo JSON.
  const batch = Date.now()
  const backups = await Promise.all(Array.from({ length: count - extra.length }, (_, index) =>
    checkPhoto({
      src: 'https://cataas.com/cat?width=800&photo=' + batch + '-' + index,
      filename: 'Gato-' + (extra.length + index + 1) + '.jpg',
      alt: 'Gato de CATAAS, foto ' + (index + 1)
    })
  ))
  return extra.concat(backups.filter(Boolean))
}

onMounted(async () => {
  const catRequest = loadCatPhotos()
  const remotePhotos = await loadGalleryImages()
  photos.value = remotePhotos ?? []
  galleryMessage.value = 'Cargando fotos adicionales...'
  isLoading.value = false

  const cats = await catRequest
  galleryMessage.value = ''
  const sources = new Set(photos.value.map(photo => photo.src))
  for (const cat of cats) {
    if (sources.has(cat.src)) continue
    photos.value.push(cat)
    sources.add(cat.src)
  }

  if (!photos.value.length) {
    galleryMessage.value = 'No hay imágenes disponibles en este momento.'
  } else if (!cats.length) {
    galleryMessage.value = 'No se pudieron cargar las fotos adicionales de Internet.'
  } else if (remotePhotos === null) {
    galleryMessage.value = 'Firebase no está disponible. Se muestran las fotos de Internet.'
  }
})

async function openPhoto(index) {
  selectedPhotoIndex.value = index
  await nextTick()
  if (!photoViewer.value?.open) photoViewer.value?.showModal()
}

function closePhoto() {
  photoViewer.value?.close()
}

function showPreviousPhoto() {
  if (!selectedPhoto.value) return
  selectedPhotoIndex.value = (selectedPhotoIndex.value - 1 + photos.value.length) % photos.value.length
}

function showNextPhoto() {
  if (!selectedPhoto.value) return
  selectedPhotoIndex.value = (selectedPhotoIndex.value + 1) % photos.value.length
}
</script>
