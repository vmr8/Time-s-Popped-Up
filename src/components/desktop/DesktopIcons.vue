<template>
  <nav class="desktop-icons" aria-label="Iconos del escritorio">
    <button
      v-for="icon in desktopIcons"
      :key="icon.label"
      class="desktop-icon"
      type="button"
      :aria-label="icon.ariaLabel"
      @click="openWindow(icon.windowId)"
    >
      <i class="icon bi" :class="icon.icon" aria-hidden="true"></i>
      <span>{{ icon.label }}</span>
    </button>
  </nav>
</template>

<script setup>
import { useWindowsStore } from '../../stores/windows'
import { useRouter } from 'vue-router'

const windows = useWindowsStore()
const router = useRouter()

function openWindow(id) {
  windows.openWindow(id)
  router.push({ name: id })
}

const desktopIcons = [
  { label: 'Equipo', ariaLabel: 'Abrir Equipo', windowId: 'computer-window', icon: 'bi-pc-display' },
  { label: 'Internet Explorer', ariaLabel: 'Abrir Internet Explorer', windowId: 'internet-window', icon: 'bi-globe2' },
  { label: 'Imágenes familiares', ariaLabel: 'Abrir Imágenes familiares', windowId: 'documents-window', icon: 'bi-folder2-open' },
  { label: 'Papelera de reciclaje', ariaLabel: 'Abrir Papelera de reciclaje', windowId: 'recycle-window', icon: 'bi-trash3' },
  { label: 'Bloc de notas', ariaLabel: 'Abrir Bloc de notas', windowId: 'notepad-window', icon: 'bi-file-earmark-text' },
  { label: 'Paint', ariaLabel: 'Abrir Paint', windowId: 'paint-window', icon: 'bi-palette' }
]
</script>
