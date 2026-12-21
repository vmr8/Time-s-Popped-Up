<template>
  <div class="notepad-body">
    <div class="notepad-toolbar" aria-label="Acciones del documento">
      <button class="window-footer-button" type="button" @click="saveDraft">Guardar</button>
      <button class="window-footer-button" type="button" @click="clearDraft">Borrar texto</button>
      <button class="window-footer-button" type="button" @click="downloadDraft">Guardar como .txt</button>
    </div>
    <textarea
      id="notepad-text"
      v-model="text"
      aria-label="Texto del Bloc de notas"
      spellcheck="false"
      placeholder="Escribe aquí..."
    ></textarea>
    <div class="app-status-bar" role="status" aria-live="polite">{{ status }}</div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'

const storageKey = 'practica-web-notepad'
const projectDescription = `TIME'S POPPED UP es una obra de net.art sobre la desconexión que provoca la sobrecarga digital. Recrea un escritorio de Windows 2000 donde una conversación y una lluvia de anuncios compiten por la atención. Al responder y cerrar ventanas, la persona participa en un ciclo de distracción que invita a preguntarse qué queda oculto tras el ruido de Internet.

La experiencia combina rutas en Vue, mensajes y pop-ups guardados como JSON, animaciones, sonidos y eventos anónimos registrados en Firebase. Las imágenes de la galería se cargan desde las URLs guardadas en Firestore.`
const text = ref(readDraft())
const status = ref('El borrador se guarda automáticamente en este navegador.')

function readDraft() {
  try {
    const savedText = window.localStorage.getItem(storageKey)
    if (savedText === null) return projectDescription

    if (savedText.startsWith('¿ESTÁS AHÍ? es una obra de net.art')) {
      const updatedText = savedText.replace(/^¿ESTÁS AHÍ\?/, "TIME'S POPPED UP")
      window.localStorage.setItem(storageKey, updatedText)
      return updatedText
    }

    return savedText
  } catch {
    return ''
  }
}

function saveDraft() {
  try {
    window.localStorage.setItem(storageKey, text.value)
    status.value = `Guardado localmente a las ${new Intl.DateTimeFormat('es-ES', {
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date())}.`
  } catch {
    status.value = 'No se pudo guardar en este navegador.'
  }
}

function clearDraft() {
  text.value = ''
  saveDraft()
}

function downloadDraft() {
  const file = new Blob([text.value], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = 'Borrador.txt'
  link.click()
  URL.revokeObjectURL(url)
  status.value = 'Descarga de Borrador.txt iniciada.'
}

watch(text, saveDraft)
</script>
