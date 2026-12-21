<template>
  <div class="retro-popup-content antivirus-security-content">
    <div class="antivirus-shield" aria-hidden="true">
      <i class="bi bi-shield-fill-exclamation"></i>
    </div>
    <div class="antivirus-security-copy">
      <span class="popup-stamp">{{ message.stamp }}</span>
      <h3>{{ message.title }}</h3>
      <p>{{ message.text }}</p>
      <ul class="popup-virus-list">
        <li>Win32/NoviaFuriosa.A</li>
        <li>Adware/PixelCeloso.B</li>
        <li>Worm/Messenger2000</li>
      </ul>
    </div>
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
const actionLabels = computed(() => props.message.buttons?.length ? props.message.buttons : ['Cerrar'])
</script>
