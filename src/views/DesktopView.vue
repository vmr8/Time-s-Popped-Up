<template>
  <main
    v-if="!isPoweredOff"
    class="desktop"
    :class="{ 'animations-paused': session.areAnimationsPaused }"
    aria-label="Escritorio de Windows 2000"
  >
    <DesktopIcons />
    <section class="welcome-note" aria-label="Bienvenida">
      <div class="eyebrow">Tu espacio digital</div>
      <h1>Bienvenido.</h1>
      <p>Un escritorio para volver a los buenos tiempos.</p>
    </section>
    <RouterView v-slot="{ Component, route: pageRoute }">
      <WindowFrame
        v-if="Component && !isCurrentWindowConnecting"
        :key="pageRoute.name"
        :window-id="pageRoute.meta.windowId"
        :title="pageRoute.meta.title"
        :icon="pageRoute.meta.icon"
        :z-index="15"
        @close="closeWindow(pageRoute.meta.windowId)"
        @minimize="minimizeWindow(pageRoute.meta.windowId)"
      >
        <component :is="Component" @close="closeWindow(pageRoute.meta.windowId)" />
      </WindowFrame>
    </RouterView>
    <ConnectionScreen
      v-if="showConnectionScreen"
      @connected="finishInternetConnection"
    />
    <ChatNotification
      v-if="showChatNotification"
      @close="closeChatNotification"
      @minimize="session.minimizeChatNotification"
    />
    <PopUpLayer v-if="showPopups" />
    <StartMenu @restart="restart" @power-off="powerOff" />
    <Taskbar />
  </main>
  <main v-else class="power-off-screen" aria-label="Equipo apagado">
    <h1>Ya puede apagar el equipo con seguridad</h1>
    <button type="button" @click="restart">Encender</button>
  </main>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import DesktopIcons from '../components/desktop/DesktopIcons.vue'
import StartMenu from '../components/desktop/StartMenu.vue'
import Taskbar from '../components/desktop/Taskbar.vue'
import ChatNotification from '../components/internet/ChatNotification.vue'
import ConnectionScreen from '../components/internet/ConnectionScreen.vue'
import PopUpLayer from '../components/popups/PopUpLayer.vue'
import WindowFrame from '../components/windows/WindowFrame.vue'
import { useSessionStore } from '../stores/session'
import { usePopupsStore } from '../stores/popups'
import { useWindowsStore } from '../stores/windows'

const isPoweredOff = ref(false)
const session = useSessionStore()
const windows = useWindowsStore()
const popups = usePopupsStore()
const router = useRouter()
const route = useRoute()
const internetWindow = computed(() => windows.windowStates.find((window) => window.id === 'internet-window'))
const isCurrentWindowConnecting = computed(() => (
  route.meta.windowId === 'internet-window'
  && internetWindow.value?.isConnecting
))
const showConnectionScreen = computed(() => isCurrentWindowConnecting.value)
const showChatNotification = computed(() => (
  route.meta.windowId === 'internet-window'
  && internetWindow.value?.isOpen
  && internetWindow.value.isConnected
  && !internetWindow.value.isMinimized
  && session.isChatNotificationVisible
))
const showPopups = computed(() => (
  route.meta.windowId === 'internet-window'
  && internetWindow.value?.isOpen
  && internetWindow.value.isConnected
  && !internetWindow.value.isMinimized
))

watch(() => route.meta.windowId, (windowId) => {
  if (windowId) windows.openWindow(windowId)
}, { immediate: true })

function finishInternetConnection() {
  windows.finishConnection('internet-window')
  session.showChatNotification()
}

function closeWindow(id) {
  if (id === 'internet-window') {
    session.cancelInternetActivity()
    popups.cancelAll()
  }
  windows.closeWindow(id)
  router.push({ name: 'desktop' })
}

function minimizeWindow(id) {
  if (id === 'internet-window') {
    session.cancelInternetActivity()
    popups.cancelAll()
  }
  windows.minimizeWindow(id)
  router.push({ name: 'desktop' })
}

function closeChatNotification() {
  session.closeChatNotification()
  popups.showFeaturedDating()
}

function resetDesktop() {
  session.resetSession()
  windows.resetWindows()
  popups.resetPopups()
}

function restart() {
  resetDesktop()
  isPoweredOff.value = false
  router.push({ name: 'boot' })
}

function powerOff() {
  resetDesktop()
  isPoweredOff.value = true
}
</script>
