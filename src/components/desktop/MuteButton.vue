<template>
  <button
    type="button"
    id="mute-button"
    :aria-label="session.isMuted ? 'Activar sonido' : 'Silenciar sonido'"
    :aria-pressed="String(session.isMuted)"
    :title="session.isMuted ? 'Activar sonido' : 'Silenciar sonido'"
    @click="session.toggleMuted"
  >
    <i class="bi" :class="session.isMuted ? 'bi-volume-mute-fill' : 'bi-volume-up-fill'" aria-hidden="true"></i>
  </button>
</template>

<script setup>
import { useSessionStore } from '../../stores/session'

const session = useSessionStore()
</script>
