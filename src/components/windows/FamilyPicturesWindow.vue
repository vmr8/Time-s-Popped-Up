<template>
  <div class="family-pictures">
    <div class="explorer-path"><i class="bi bi-folder-fill text-warning" aria-hidden="true"></i> C:\Documents and Settings\Usuario\Mis documentos\Imágenes familiares</div>
    <div class="explorer-view">
      <aside class="explorer-detail-pane">
        <h3>Imágenes familiares</h3>
        <i class="bi bi-images folder-detail-icon" aria-hidden="true"></i>
        <p>Una pequeña colección de fotos guardadas en este equipo.</p>
        <p>{{ photos.length }} imágenes</p>
      </aside>
      <div class="explorer-files">
        <p class="explorer-heading"><strong>Imágenes familiares</strong><span>{{ photos.length }} elementos</span></p>
        <p v-if="isLoading" class="app-status-bar" role="status">Cargando imágenes desde Firebase...</p>
        <p v-else-if="galleryMessage" class="app-status-bar" role="status">{{ galleryMessage }}</p>
        <div v-else class="cat-gallery" aria-label="Galería de imágenes familiares">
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

onMounted(async () => {
  const remotePhotos = await loadGalleryImages()
  photos.value = remotePhotos ?? []
  galleryMessage.value = remotePhotos === null
    ? 'No se pudo conectar con Firebase. Comprueba la configuración e inténtalo de nuevo.'
    : remotePhotos.length === 0
      ? 'No hay imágenes registradas en Firebase.'
      : ''
  isLoading.value = false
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
