<template>
  <div class="retro-popup-content popup-dialog-content">
    <div class="popup-dialog-message">
      <i
        class="bi"
        :class="message.icon || 'bi-info-circle-fill'"
        :data-dialog-type="message.dialogType || 'information'"
        aria-hidden="true"
      ></i>
      <div>
        <strong class="popup-dialog-title">{{ message.title }}</strong>
        <p>{{ message.text }}</p>
      </div>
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
const actionLabels = computed(() => props.message.buttons?.length ? props.message.buttons : ['Aceptar'])
</script>
