<template>
  <div class="popup-banner-template">
    <div class="popup-banner-art" @pointerdown="emit('drag-start', $event)">
      <span>{{ message.stamp || 'OFERTA ESPECIAL' }}</span>
      <button
        type="button"
        data-popup-close
        aria-label="Cerrar anuncio"
        :class="{ 'popup-close-trap': behavior === 'trap' }"
        @click.stop="emit('title-close')"
        @pointerenter="emit('evasive-hover')"
      >
        <i class="bi bi-x" aria-hidden="true"></i>
      </button>
    </div>
    <div class="popup-banner-content">
      <h3>{{ message.title }}</h3>
      <p>{{ message.text }}</p>
      <div class="popup-price-star">{{ message.price || '¡OFERTA!' }}</div>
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
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  message: { type: Object, required: true },
  behavior: { type: String, default: 'normal' }
})

const emit = defineEmits(['dismiss', 'title-close', 'drag-start', 'evasive-hover'])
const actionLabels = computed(() => props.message.buttons?.length ? props.message.buttons : ['Ver oferta'])
</script>
