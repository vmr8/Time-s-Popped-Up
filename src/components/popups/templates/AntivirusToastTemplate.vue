<template>
  <div class="popup-antivirus-toast">
    <div class="antivirus-toast-copy">
      <strong>{{ message.title }}</strong>
      <span>{{ message.text }}</span>
      <div class="retro-popup-actions">
        <button type="button" @click="emit('open-antivirus')">Abrir antivirus</button>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  message: { type: Object, required: true },
  behavior: { type: String, default: 'normal' }
})

const emit = defineEmits(['dismiss', 'title-close', 'drag-start', 'evasive-hover', 'open-antivirus'])
</script>
