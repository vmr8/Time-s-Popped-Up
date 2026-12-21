<template>
  <div class="retro-popup-content antivirus-novia-content">
    <span class="popup-stamp">{{ message.stamp }}</span>
    <div class="antivirus-novia-alert">
      <i class="bi bi-exclamation-triangle-fill" aria-hidden="true"></i>
      ARCHIVO SOSPECHOSO
    </div>
    <h3>{{ message.title }}</h3>
    <p>{{ message.text }}</p>
    <code>C:\Messenger\Contactos\Novia.exe</code>
    <ul class="popup-virus-list">
      <li>Comportamiento: mensajes repetidos</li>
      <li>Riesgo: alto nivel de reproches</li>
    </ul>
    <div class="retro-popup-actions">
      <button
        v-for="(label, index) in actionLabels"
        :key="`${index}-${label}`"
        type="button"
        @click="emit('dismiss')"
      >
        {{ label }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  message: { type: Object, required: true },
  behavior: { type: String, default: 'normal' }
})

const emit = defineEmits(['dismiss', 'title-close', 'drag-start', 'evasive-hover', 'open-antivirus'])
const actionLabels = computed(() => props.message.buttons?.length ? props.message.buttons : ['Cerrar alerta'])
</script>
