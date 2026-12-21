<template>
  <section class="messenger-page" aria-label="Interfaz de Windows Messenger">
    <aside class="messenger-contacts">
      <div class="messenger-account"><i class="bi bi-circle-fill" aria-hidden="true"></i>Usuario conectado</div>
      <strong>Contactos</strong>
      <h2>En línea ({{ session.finalReached ? 0 : 1 }})</h2>
      <div class="messenger-contact">
        <i class="bi" :class="session.finalReached ? 'bi-circle' : 'bi-person-circle'" aria-hidden="true"></i>
        <span>{{ session.finalReached ? 'novia · este usuario te ha bloqueado' : 'novia · disponible' }}</span>
      </div>
      <h2>Estado</h2>
      <div>{{ session.finalReached ? 'Bloqueada' : 'Disponible' }}</div>
    </aside>
    <div class="messenger-conversation">
      <div class="messenger-conversation-header"><i class="bi bi-chat-dots-fill" aria-hidden="true"></i> Conversación con novia</div>
      <div class="messenger-history" aria-live="polite">
        <p><strong>Windows Messenger:</strong> novia está conectada.</p>
        <p><strong>novia:</strong> {{ currentMessage.text }}</p>
        <p v-for="(message, index) in session.sentMessages" :key="`${index}-${message}`" class="messenger-outgoing">
          <strong>Tú:</strong> {{ message }}
        </p>
      </div>
      <div class="messenger-compose">
        <strong>Escribe un mensaje:</strong>
        <div class="messenger-compose-box" aria-hidden="true"></div>
        <div v-if="session.sendStatus" class="messenger-send-status" role="status">{{ session.sendStatus }}</div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import girlfriendMessages from '../../data/girlfriendMessages.json'
import { useSessionStore } from '../../stores/session'

const session = useSessionStore()
const currentMessage = computed(() => girlfriendMessages[session.currentMessageIndex])
</script>
