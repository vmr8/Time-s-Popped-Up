<template>
  <div class="retro-popup-content popup-clickbait-content">
    <span class="popup-stamp">{{ message.stamp || 'NO TE LO VAS A CREER' }}</span>
    <h3>
      <span
        v-for="(part, index) in headlineParts"
        :key="`${index}-${part.text}`"
        :class="part.style ? `clickbait-${part.style}` : null"
      >{{ part.text }}</span>
    </h3>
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
const headlineParts = computed(() => (
  props.message.headlineParts?.length
    ? props.message.headlineParts
    : [{ text: props.message.title }]
))
const actionLabels = computed(() => props.message.buttons?.length ? props.message.buttons : ['Descubrir'])
</script>
