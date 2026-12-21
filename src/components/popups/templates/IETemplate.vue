<template>
  <div class="popup-ie-template">
    <div class="popup-browser-address">
      <i class="bi bi-globe2" aria-hidden="true"></i>
      {{ message.address || 'http://correo-gratis.example.com/bandeja' }}
    </div>
    <div class="retro-popup-content popup-ie-content">
      <h3>{{ message.title }}</h3>
      <p>{{ message.text }}</p>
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
    <footer class="popup-ie-statusbar">
      <span>Listo</span>
      <span><i class="bi bi-globe2" aria-hidden="true"></i> Internet</span>
    </footer>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  message: { type: Object, required: true },
  behavior: { type: String, default: 'normal' }
})

const emit = defineEmits(['dismiss', 'title-close', 'drag-start', 'evasive-hover', 'open-antivirus'])
const actionLabels = computed(() => props.message.buttons?.length ? props.message.buttons : ['Cerrar'])
</script>
