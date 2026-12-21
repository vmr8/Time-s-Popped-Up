<template>
  <div>
    <div class="browser-toolbar">
      <button type="button" aria-label="Atrás"><i class="bi bi-arrow-left" aria-hidden="true"></i></button>
      <button type="button" aria-label="Adelante"><i class="bi bi-arrow-right" aria-hidden="true"></i></button>
      <button type="button" aria-label="Actualizar"><i class="bi bi-arrow-clockwise" aria-hidden="true"></i></button>
      <div class="input-group">
        <span class="input-group-text"><i class="bi bi-globe2" aria-hidden="true"></i></span>
        <input class="form-control" value="http://messenger.msn.com" aria-label="Dirección web" readonly>
      </div>
    </div>
    <MessengerPage />
    <div class="window-footer">
      <span class="me-auto align-self-center small text-secondary">Windows Messenger · conectado</span>
      <button type="button" @click="emit('close')">Cerrar</button>
    </div>
  </div>
</template>

<script setup>
import MessengerPage from './MessengerPage.vue'

const emit = defineEmits(['close'])
</script>
