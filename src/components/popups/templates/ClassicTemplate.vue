<template>
  <div class="retro-popup-content">
    <span class="popup-stamp">
      <i class="bi" :class="message.icon || 'bi-exclamation-circle-fill'" aria-hidden="true"></i>
      &nbsp; {{ message.stamp || 'Mensaje importante' }}
    </span>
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
