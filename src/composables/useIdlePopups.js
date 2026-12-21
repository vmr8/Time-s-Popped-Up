import { onBeforeUnmount, watch } from 'vue'
import { useSessionStore } from '../stores/session'
import { useWindowsStore } from '../stores/windows'
import { usePopupsStore } from '../stores/popups'

export function useIdlePopups() {
  const session = useSessionStore()
  const windows = useWindowsStore()
  const popups = usePopupsStore()
  let idleTimer = null

  function canShowIdlePopup() {
    const internetWindow = windows.windowStates.find((window) => window.id === 'internet-window')
    return Boolean(
      internetWindow?.isOpen
      && internetWindow.isConnected
      && !internetWindow.isMinimized
      && session.isChatNotificationVisible
      && !session.replyPending
      && !session.finalReached
      && popups.openPopupCount === 0
      && !popups.isWaveActive
    )
  }

  function scheduleIdlePopup() {
    window.clearTimeout(idleTimer)
    idleTimer = null
    if (!canShowIdlePopup()) return

    idleTimer = window.setTimeout(() => {
      idleTimer = null
      if (canShowIdlePopup()) popups.createIdlePopup()
    }, 3000 + Math.floor(Math.random() * 3001))
  }

  watch(
    () => {
      const internetWindow = windows.windowStates.find((window) => window.id === 'internet-window')
      return [
        internetWindow?.isOpen,
        internetWindow?.isConnected,
        internetWindow?.isMinimized,
        session.isChatNotificationVisible,
        session.replyPending,
        session.finalReached,
        popups.openPopupCount,
        popups.isWaveActive
      ]
    },
    scheduleIdlePopup,
    { immediate: true }
  )

  onBeforeUnmount(() => {
    window.clearTimeout(idleTimer)
  })
}