<template>
  <section
    ref="notification"
    class="relationship-notification"
    :class="{ 'relationship-notification-front': popups.openPopupCount > 0 }"
    role="dialog"
    aria-label="Conversación con novia"
    aria-live="polite"
  >
    <div class="relationship-titlebar" @pointerdown="startDragging">
      <span class="relationship-title"><i class="bi bi-chat-heart-fill" aria-hidden="true"></i>{{ currentMessage.sender }}</span>
      <span v-if="popups.openPopupCount > 0" class="relationship-typing">novia está escribiendo…</span>
      <span class="relationship-controls">
        <button type="button" aria-label="Minimizar conversación" @click="emit('minimize')"><i class="bi bi-dash" aria-hidden="true"></i></button>
        <button type="button" aria-label="Cerrar conversación" @click="emit('close')"><i class="bi bi-x" aria-hidden="true"></i></button>
      </span>
    </div>
    <div :key="session.currentMessageIndex" class="relationship-message">{{ currentMessage.text }}</div>
    <div v-if="session.finalReached" class="relationship-blocked">Este usuario te ha bloqueado.</div>
    <form class="relationship-reply" @submit.prevent="submitReply">
      <input
        v-model="replyText"
        type="text"
        aria-label="Responder a la novia"
        :disabled="session.replyPending || session.finalReached"
        :placeholder="replyPlaceholder"
      >
      <button type="submit" :disabled="session.replyPending || session.finalReached">Enviar</button>
    </form>
    <div v-if="session.sendStatus" class="relationship-send-status" role="status">{{ session.sendStatus }}</div>
  </section>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useDraggable } from '../../composables/useDraggable'
import girlfriendMessages from '../../data/girlfriendMessages.json'
import { usePopupsStore } from '../../stores/popups'
import { useSessionStore } from '../../stores/session'

const session = useSessionStore()
const popups = usePopupsStore()
const emit = defineEmits(['close', 'minimize'])
const notification = ref(null)
const replyText = ref('')
const currentMessage = computed(() => girlfriendMessages[session.currentMessageIndex])
const replyPlaceholder = computed(() => {
  if (session.finalReached) return 'Usuario bloqueado'
  if (session.replyPending) return 'Cierra las ventanas emergentes…'
  return 'Escribe una respuesta...'
})
const { startDragging } = useDraggable(notification)

watch(() => session.currentMessageIndex, () => {
  replyText.value = ''
})

function submitReply() {
  if (session.submitReply(replyText.value)) {
    popups.startReplyWave(session.currentMessageIndex)
    replyText.value = ''
  }
}
</script>
