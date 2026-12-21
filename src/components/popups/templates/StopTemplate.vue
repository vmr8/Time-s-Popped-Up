<template>
  <div class="retro-popup-content popup-stop-content">
    <div class="popup-stop-sign">
      <strong>
        <span
          v-for="(word, index) in titleWords"
          :key="`${index}-${word}`"
          class="popup-headline-word"
        >{{ word }}{{ index < titleWords.length - 1 ? ' ' : '' }}</span>
      </strong>
    </div>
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
const titleWords = computed(() => (props.message.title || 'STOP').split(/\s+/))
const actionLabels = computed(() => props.message.buttons?.length ? props.message.buttons : ['Sí'])
</script>
