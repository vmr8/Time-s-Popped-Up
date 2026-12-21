<template>
  <footer class="taskbar">
    <button
      class="start-button"
      id="start-button"
      type="button"
      aria-label="Abrir menú Inicio"
      :aria-expanded="String(session.isStartMenuOpen)"
      @click="session.toggleStartMenu"
    >
      <i class="bi bi-windows" aria-hidden="true"></i> Inicio
    </button>
    <div class="task-apps" aria-label="Aplicaciones abiertas">
      <button
        v-for="window in windows.openWindows"
        :key="window.id"
        class="task-app"
        :class="{ active: window.id === windows.activeWindowId }"
        :aria-current="window.id === route.meta.windowId ? 'page' : undefined"
        type="button"
        @click="openWindow(window.id)"
      >
        <i class="bi" :class="window.icon" aria-hidden="true"></i> {{ window.title }}
      </button>
      <button
        v-if="session.isChatNotificationMinimized"
        class="task-app active"
        type="button"
        @click="session.restoreChatNotification"
      >
        <i class="bi bi-chat-dots-fill" aria-hidden="true"></i> Conversación con novia
      </button>
    </div>
    <div class="tray">
      <div class="tray-icons">
        <MuteButton />
        <i class="bi bi-wifi" aria-hidden="true"></i>
      </div>
      <div id="clock" aria-label="Fecha y hora"><span>{{ time }}</span><br><span>{{ date }}</span></div>
    </div>
  </footer>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import MuteButton from './MuteButton.vue'
import { useSessionStore } from '../../stores/session'
import { useWindowsStore } from '../../stores/windows'

const session = useSessionStore()
const windows = useWindowsStore()
const route = useRoute()
const router = useRouter()
const time = ref('')
const date = ref('')
let clockInterval

function openWindow(id) {
  windows.openWindow(id)
  router.push({ name: id })
}

function updateClock() {
  const now = new Date()
  time.value = new Intl.DateTimeFormat('es-ES', { hour: '2-digit', minute: '2-digit' }).format(now)
  date.value = new Intl.DateTimeFormat('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(now)
}

onMounted(() => {
  updateClock()
  clockInterval = window.setInterval(updateClock, 30_000)
})

onBeforeUnmount(() => {
  window.clearInterval(clockInterval)
})
</script>
