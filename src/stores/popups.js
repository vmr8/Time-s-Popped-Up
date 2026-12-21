import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { playAntivirusSound, playPopupSound } from '../composables/useAudio'
import girlfriendMessages from '../data/girlfriendMessages.json'
import popupCatalog from '../data/popupCatalog.json'
import { recordPopupEvent } from '../firebase'
import { useSessionStore } from './session'

const popupWaveSizes = [4, 7, 10, 13, 16, 20]

export const usePopupsStore = defineStore('popups', () => {
  const popupWindows = ref([])
  const queuedPopups = ref([])
  const isWaveActive = ref(false)
  const openPopupCount = computed(() => popupWindows.value.length)

  let nextPopupId = 0
  let popupSequence = 0
  let nextWaveId = 0
  let currentWave = null
  let popupDeck = []
  let spawnTimer = null
  let featuredDatingShown = false

  function refillPopupDeck() {
    const girlfriendAds = popupCatalog.girlfriendAds.map((ad) => ({
      ...ad,
      text: `${girlfriendMessages[ad.quoteIndex].text} ${ad.text}`,
      template: 'classic'
    }))
    popupDeck = [...popupCatalog.messages, ...girlfriendAds]
    for (let index = popupDeck.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1))
      ;[popupDeck[index], popupDeck[swapIndex]] = [popupDeck[swapIndex], popupDeck[index]]
    }
  }

  function nextPopupMessage() {
    if (popupDeck.length === 0) refillPopupDeck()
    return popupDeck.pop()
  }

  function createPopup({
    waveId = null,
    placement = 'random',
    placementIndex = 0,
    messageOverride = null
  } = {}) {
    const message = messageOverride || nextPopupMessage()
    const behaviorIndex = popupSequence % 4
    const behavior = message.featured
      ? 'normal'
      : behaviorIndex === 0 ? 'trap' : behaviorIndex === 2 ? 'evasive' : 'normal'
    const popup = {
      id: ++nextPopupId,
      message,
      waveId,
      placement,
      placementIndex,
      behavior,
      evasions: 0,
      left: 8,
      top: 8,
      zIndex: 60
    }
    popupSequence += 1
    popupWindows.value.push(popup)
    void recordPopupEvent('popup_opened', message.template || 'classic')
    bringPopupToFront(popup.id)
    if (message.antivirus) playAntivirusSound()
    else playPopupSound()
  }

  function startReplyWave(messageIndex) {
    if (currentWave || !popupWaveSizes[messageIndex]) return
    const session = useSessionStore()
    if (!session.replyPending) return

    const waveId = ++nextWaveId
    const count = popupWaveSizes[messageIndex]
    const antivirusMessage = Math.random() < 0.3
      ? popupCatalog.antivirusVariants[Math.floor(Math.random() * popupCatalog.antivirusVariants.length)]
      : null
    const antivirusIndex = antivirusMessage ? Math.floor(Math.random() * count) : -1
    currentWave = { id: waveId, remaining: count, closed: 0, messageAdvanced: false }
    isWaveActive.value = true
    queuedPopups.value.push(...Array.from({ length: count }, (_, index) => ({
      waveId,
      placement: index === antivirusIndex && antivirusMessage?.template === 'antivirus-toast'
        ? 'bottom-right'
        : index >= 5 ? 'around-chat' : 'random',
      placementIndex: index >= 5 ? index - 5 : index,
      messageOverride: index === antivirusIndex ? antivirusMessage : null
    })))
    spawnNextPopup()
  }

  function spawnNextPopup() {
    if (spawnTimer !== null) return
    const queuedPopup = queuedPopups.value.shift()
    if (!queuedPopup) {
      finishWaveIfClosed()
      return
    }

    createPopup(queuedPopup)
    if (queuedPopups.value.length > 0) {
      spawnTimer = window.setTimeout(() => {
        spawnTimer = null
        spawnNextPopup()
      }, 100 + Math.floor(Math.random() * 201))
    } else {
      finishWaveIfClosed()
    }
  }

  function finishWaveIfClosed() {
    if (
      !currentWave
      || currentWave.remaining > 0
      || queuedPopups.value.some((popup) => popup.waveId === currentWave.id)
      || popupWindows.value.length > 0
    ) return

    const finishedWave = currentWave
    currentWave = null
    isWaveActive.value = false
    useSessionStore().advanceMessage(finishedWave.messageAdvanced)
  }

  function removePopup(id) {
    const popupIndex = popupWindows.value.findIndex((popup) => popup.id === id)
    if (popupIndex === -1) return
    const [popup] = popupWindows.value.splice(popupIndex, 1)
    void recordPopupEvent('popup_closed', popup.message.template || 'classic')

    if (popup.waveId !== null && currentWave?.id === popup.waveId) {
      currentWave.remaining -= 1
      currentWave.closed += 1
      if (currentWave.closed % 3 === 0) {
        const messageAdvanced = useSessionStore().advanceIncomingMessage()
        currentWave.messageAdvanced = currentWave.messageAdvanced || messageAdvanced
      }
    }
    finishWaveIfClosed()
  }

  function closeByTitle(id) {
    const popup = popupWindows.value.find((item) => item.id === id)
    if (!popup) return
    if (popup.behavior !== 'trap') {
      removePopup(id)
      return
    }

    if (popup.waveId !== null && currentWave?.id === popup.waveId) {
      currentWave.remaining += 2
    }
    queuedPopups.value.push(
      { waveId: popup.waveId, placement: 'random', placementIndex: popupSequence },
      { waveId: popup.waveId, placement: 'random', placementIndex: popupSequence + 1 }
    )
    if (spawnTimer === null) spawnNextPopup()
  }

  function cancelAll() {
    window.clearTimeout(spawnTimer)
    spawnTimer = null
    queuedPopups.value = []
    popupWindows.value = []
    currentWave = null
    isWaveActive.value = false
  }

  function clearPopupsForSafeMode() {
    if (popupWindows.value.length === 0 && queuedPopups.value.length === 0) return

    window.clearTimeout(spawnTimer)
    spawnTimer = null
    queuedPopups.value = []
    popupWindows.value = []

    if (!currentWave) {
      isWaveActive.value = false
      return
    }

    currentWave.remaining = 0
    finishWaveIfClosed()
  }

  function resetPopups() {
    cancelAll()
    nextPopupId = 0
    popupSequence = 0
    nextWaveId = 0
    popupDeck = []
    featuredDatingShown = false
  }

  function createIdlePopup() {
    if (popupWindows.value.length > 0 || isWaveActive.value) return
    createPopup({ placement: 'around-chat' })
  }

  function openAntivirus(id) {
    const popup = popupWindows.value.find((item) => item.id === id)
    if (!popup || popup.message.template !== 'antivirus-toast') return

    const fullAntivirus = popupCatalog.antivirusVariants.find((variant) => variant.template === 'antivirus-scan')
    if (!fullAntivirus) throw new Error('No se encontró la plantilla de análisis antivirus.')
    if (popup.waveId !== null && currentWave?.id === popup.waveId) currentWave.remaining += 1
    removePopup(id)
    createPopup({
      waveId: popup.waveId,
      placement: 'random',
      placementIndex: popupSequence,
      messageOverride: fullAntivirus
    })
  }

  function showFeaturedDating() {
    cancelAll()
    useSessionStore().replyPending = false
    if (featuredDatingShown) return

    featuredDatingShown = true
    createPopup({
      placement: 'center',
      messageOverride: popupCatalog.featuredDating
    })
  }

  function bringPopupToFront(id) {
    const popup = popupWindows.value.find((item) => item.id === id)
    if (!popup) return
    const highestZIndex = popupWindows.value.reduce((highest, item) => Math.max(highest, item.zIndex), 59)
    popup.zIndex = highestZIndex + 1
    if (!popup.message.antivirus) {
      const antivirusPopup = popupWindows.value
        .filter((item) => item.message.antivirus)
        .sort((first, second) => second.zIndex - first.zIndex)[0]
      if (antivirusPopup) antivirusPopup.zIndex = popup.zIndex + 1
    }
  }

  function positionPopup(id, element, layer) {
    const popup = popupWindows.value.find((item) => item.id === id)
    if (!popup || !element || !layer) return

    const maxLeft = Math.max(8, layer.clientWidth - element.offsetWidth - 8)
    const maxTop = Math.max(8, layer.clientHeight - element.offsetHeight - 8)
    let position

    if (popup.placement === 'center') {
      position = {
        left: (layer.clientWidth - element.offsetWidth) / 2,
        top: (layer.clientHeight - element.offsetHeight) / 2
      }
    } else if (popup.placement === 'bottom-right') {
      position = { left: maxLeft, top: maxTop }
    } else if (popup.placement === 'around-chat') {
      const chat = document.querySelector('.relationship-notification')
      if (chat) {
        const chatRect = chat.getBoundingClientRect()
        const layerRect = layer.getBoundingClientRect()
        const chatLeft = chatRect.left - layerRect.left
        const chatTop = chatRect.top - layerRect.top
        const chatRight = chatLeft + chatRect.width
        const chatBottom = chatTop + chatRect.height
        const gap = 12
        const candidates = [
          { left: chatLeft - element.offsetWidth - gap, top: chatTop },
          { left: chatRight + gap, top: chatTop },
          { left: chatLeft, top: chatTop - element.offsetHeight - gap },
          { left: chatLeft, top: chatBottom + gap },
          { left: chatLeft - element.offsetWidth - gap, top: chatBottom - element.offsetHeight },
          { left: chatRight + gap, top: chatBottom - element.offsetHeight }
        ]
        position = candidates.filter(({ left, top }) => (
          left >= 8
          && left <= maxLeft
          && top >= 8
          && top <= maxTop
          && (left + element.offsetWidth <= chatLeft - gap
            || left >= chatRight + gap
            || top + element.offsetHeight <= chatTop - gap
            || top >= chatBottom + gap)
        ))
        if (position.length > 0) {
          position = position[Math.floor(Math.random() * position.length)]
        } else {
          position = [
            { left: 8, top: 8 },
            { left: maxLeft, top: 8 },
            { left: 8, top: maxTop },
            { left: maxLeft, top: maxTop }
          ].find(({ left, top }) => (
            left + element.offsetWidth <= chatLeft - gap
            || left >= chatRight + gap
            || top + element.offsetHeight <= chatTop - gap
            || top >= chatBottom + gap
          ))
        }
      }
    }

    if (!position) {
      position = {
        left: Math.round(8 + Math.random() * Math.max(0, maxLeft - 8)),
        top: Math.round(8 + Math.random() * Math.max(0, maxTop - 8))
      }
    }
    popup.left = Math.round(Math.max(8, Math.min(maxLeft, position.left)))
    popup.top = Math.round(Math.max(8, Math.min(maxTop, position.top)))
  }

  function moveEvasivePopup(id, width, height, layerWidth, layerHeight) {
    const popup = popupWindows.value.find((item) => item.id === id)
    if (!popup || popup.behavior !== 'evasive' || popup.evasions >= 2) return
    const direction = Math.random() < 0.5 ? -1 : 1
    const deltaX = (80 + Math.random() * 100) * direction
    const deltaY = (60 + Math.random() * 90) * (Math.random() < 0.5 ? -1 : 1)
    const maxLeft = Math.max(8, layerWidth - width - 8)
    const maxTop = Math.max(8, layerHeight - height - 8)
    popup.left = Math.round(Math.max(8, Math.min(maxLeft, popup.left + deltaX)))
    popup.top = Math.round(Math.max(8, Math.min(maxTop, popup.top + deltaY)))
    popup.evasions += 1
  }

  function updatePopupPosition(id, left, top) {
    const popup = popupWindows.value.find((item) => item.id === id)
    if (!popup) return
    popup.left = left
    popup.top = top
  }

  return {
    bringPopupToFront,
    cancelAll,
    clearPopupsForSafeMode,
    closeByTitle,
    createIdlePopup,
    isWaveActive,
    moveEvasivePopup,
    openAntivirus,
    openPopupCount,
    popupWindows,
    positionPopup,
    resetPopups,
    removePopup,
    startReplyWave,
    showFeaturedDating,
    updatePopupPosition
  }
})