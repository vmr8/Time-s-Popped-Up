<template>
  <aside class="start-menu" id="start-menu" aria-label="Menú Inicio" v-show="session.isStartMenuOpen">
    <div class="menu-profile">
      <div class="profile-avatar" aria-hidden="true"><i class="bi bi-person-fill"></i></div>
      <div><strong>Usuario</strong><div class="small opacity-75">Sesión iniciada</div></div>
    </div>
    <div class="menu-body">
      <div class="menu-list">
        <button class="menu-link" type="button" @click="launchWindow('internet-window')"><i class="bi bi-globe2"></i> Internet Explorer</button>
        <button class="menu-link" type="button" @click="launchWindow('computer-window')"><i class="bi bi-pc-display"></i> Equipo</button>
        <button class="menu-link" type="button" @click="launchWindow('recycle-window')"><i class="bi bi-trash3"></i> Papelera</button>
      </div>
      <div class="menu-list">
        <button class="menu-link" type="button" @click="launchWindow('documents-window')"><i class="bi bi-folder2-open" aria-hidden="true"></i> Imágenes familiares</button>
        <button class="menu-link" type="button" @click="launchWindow('notepad-window')"><i class="bi bi-file-earmark-text" aria-hidden="true"></i> Bloc de notas</button>
        <button class="menu-link" type="button" @click="launchWindow('paint-window')"><i class="bi bi-palette" aria-hidden="true"></i> Paint</button>
        <label class="menu-motion-toggle">
          <input v-model="session.areAnimationsPaused" type="checkbox" aria-label="Pausar animaciones intensas">
          <span>{{ session.areAnimationsPaused ? 'Animaciones en pausa' : 'Pausar animaciones' }}</span>
        </label>
      </div>
    </div>
    <div class="menu-footer">
      <button id="restart-button" type="button" @click="emit('restart')"><i class="bi bi-arrow-clockwise" aria-hidden="true"></i> Reiniciar</button>
      <button id="power-button" ref="powerButton" type="button" @click="openShutdownDialog"><i class="bi bi-power" aria-hidden="true"></i> &nbsp; Apagar equipo</button>
    </div>
  </aside>
  <div v-if="isShutdownDialogOpen" class="shutdown-overlay" @click.self="closeShutdownDialog">
    <section
      class="shutdown-dialog"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shutdown-dialog-title"
      @keydown.esc.stop.prevent="closeShutdownDialog"
      @keydown.tab="trapDialogFocus"
    >
      <header class="shutdown-dialog-titlebar">
        <i class="bi bi-windows" aria-hidden="true"></i>
        <h2 id="shutdown-dialog-title">Apagar Windows</h2>
      </header>
      <div class="shutdown-dialog-content">
        <i class="bi bi-power shutdown-dialog-icon" aria-hidden="true"></i>
        <div class="shutdown-choice">
          <label for="shutdown-action">¿Qué desea que haga el equipo?</label>
          <select id="shutdown-action" ref="shutdownActionSelect" v-model="selectedAction">
            <option value="restart">Reiniciar</option>
            <option value="power-off">Apagar</option>
            <option value="safe-mode">Quitar ventanas emergentes (modo seguro)</option>
          </select>
        </div>
      </div>
      <footer class="shutdown-dialog-buttons">
        <button type="button" @click="acceptShutdownAction">Aceptar</button>
        <button type="button" @click="closeShutdownDialog">Cancelar</button>
      </footer>
    </section>
  </div>
</template>

<script setup>
import { nextTick, ref } from 'vue'
import { useRouter } from 'vue-router'
import { usePopupsStore } from '../../stores/popups'
import { useSessionStore } from '../../stores/session'
import { useWindowsStore } from '../../stores/windows'

const emit = defineEmits(['power-off', 'restart'])
const session = useSessionStore()
const windows = useWindowsStore()
const popups = usePopupsStore()
const router = useRouter()
const isShutdownDialogOpen = ref(false)
const selectedAction = ref('power-off')
const powerButton = ref(null)
const shutdownActionSelect = ref(null)

function launchWindow(id) {
  windows.openWindow(id)
  session.closeStartMenu()
  router.push({ name: id })
}

function openShutdownDialog() {
  isShutdownDialogOpen.value = true
  nextTick(() => shutdownActionSelect.value?.focus())
}

function closeShutdownDialog() {
  isShutdownDialogOpen.value = false
  nextTick(() => powerButton.value?.focus())
}

function acceptShutdownAction() {
  isShutdownDialogOpen.value = false
  if (selectedAction.value === 'restart') {
    emit('restart')
    return
  }
  if (selectedAction.value === 'power-off') {
    emit('power-off')
    return
  }
  popups.clearPopupsForSafeMode()
  nextTick(() => powerButton.value?.focus())
}

function trapDialogFocus(event) {
  const focusableElements = Array.from(event.currentTarget.querySelectorAll('select, button:not([disabled])'))
  const firstElement = focusableElements[0]
  const lastElement = focusableElements[focusableElements.length - 1]
  if (event.shiftKey && document.activeElement === firstElement) {
    event.preventDefault()
    lastElement.focus()
  } else if (!event.shiftKey && document.activeElement === lastElement) {
    event.preventDefault()
    firstElement.focus()
  }
}
</script>
