import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

const windowDetails = {
  'computer-window': { title: 'Centro de bienvenida', icon: 'bi-windows' },
  'internet-window': { title: 'Internet Explorer', icon: 'bi-globe2' },
  'recycle-window': { title: 'Papelera de reciclaje', icon: 'bi-trash3' },
  'documents-window': { title: 'Imágenes familiares', icon: 'bi-folder2-open' },
  'notepad-window': { title: 'Bloc de notas', icon: 'bi-file-earmark-text' },
  'paint-window': { title: 'Paint', icon: 'bi-palette' }
}

export const useWindowsStore = defineStore('windows', () => {
  let nextZIndex = 14
  const windowStates = ref(createWindowStates())
  const openWindows = computed(() => windowStates.value.filter((window) => window.isOpen))
  const activeWindowId = ref('computer-window')

  function createWindowStates() {
    return Object.entries(windowDetails).map(([id, details]) => ({
      id,
      ...details,
      isOpen: id === 'computer-window',
      isMinimized: false,
      isConnecting: false,
      isConnected: false,
      zIndex: id === 'computer-window' ? 5 : 4
    }))
  }

  function openWindow(id) {
    const window = windowStates.value.find((item) => item.id === id)
    if (!window) return
    if (id === 'internet-window' && !window.isConnected && !window.isConnecting) {
      window.isConnecting = true
    }
    window.isOpen = true
    window.isMinimized = false
    bringToFront(id)
  }

  function finishConnection(id) {
    const window = windowStates.value.find((item) => item.id === id)
    if (!window || !window.isOpen || window.isMinimized || !window.isConnecting) return
    window.isConnecting = false
    window.isConnected = true
    bringToFront(id)
  }

  function closeWindow(id) {
    const window = windowStates.value.find((item) => item.id === id)
    if (!window) return
    if (id === 'internet-window') {
      window.isConnecting = false
      window.isConnected = false
    }
    window.isOpen = false
    window.isMinimized = false
    if (activeWindowId.value === id) activateTopWindow()
  }

  function minimizeWindow(id) {
    const window = windowStates.value.find((item) => item.id === id)
    if (!window || !window.isOpen) return
    if (id === 'internet-window') {
      window.isConnecting = false
      window.isConnected = false
    }
    window.isMinimized = true
    if (activeWindowId.value === id) activateTopWindow()
  }

  function bringToFront(id) {
    const window = windowStates.value.find((item) => item.id === id)
    if (!window || !window.isOpen || window.isMinimized) return
    window.zIndex = ++nextZIndex
    activeWindowId.value = id
  }

  function activateTopWindow() {
    const topWindow = windowStates.value
      .filter((window) => window.isOpen && !window.isMinimized)
      .sort((first, second) => second.zIndex - first.zIndex)[0]
    activeWindowId.value = topWindow?.id ?? null
  }

  function resetWindows() {
    nextZIndex = 14
    windowStates.value = createWindowStates()
    activeWindowId.value = 'computer-window'
  }

  return {
    activeWindowId,
    bringToFront,
    closeWindow,
    finishConnection,
    minimizeWindow,
    openWindow,
    openWindows,
    resetWindows,
    windowStates
  }
})
