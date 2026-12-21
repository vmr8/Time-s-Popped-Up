<template>
  <section class="connection-screen" aria-label="Conectando con Windows Messenger" role="status" aria-busy="true">
    <div class="connection-window">
      <header><i class="bi bi-globe2" aria-hidden="true"></i> Conectando...</header>
      <div class="connection-content">
        <div class="connection-message"><span class="connection-spinner" aria-hidden="true"></span><span>Conectando con Messenger...</span></div>
        <div class="connection-progress" role="progressbar" aria-label="Conectando" aria-valuemin="0" aria-valuemax="100" :aria-valuenow="progress">
          <span :style="{ width: `${progress}%`, '--connection-duration': `${duration}ms` }"></span>
        </div>
        <p>Estableciendo conexión con el servidor...</p>
      </div>
    </div>
  </section>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

const emit = defineEmits(['connected'])
const duration = ref(3500)
const progress = ref(0)
let connectionTimer
let progressFrame

onMounted(() => {
  duration.value = 3000 + Math.floor(Math.random() * 1001)
  document.documentElement.classList.add('loading-cursor')
  progressFrame = window.requestAnimationFrame(() => {
    progress.value = 100
  })
  connectionTimer = window.setTimeout(() => {
    emit('connected')
  }, duration.value)
})

onBeforeUnmount(() => {
  window.clearTimeout(connectionTimer)
  window.cancelAnimationFrame(progressFrame)
  document.documentElement.classList.remove('loading-cursor')
})
</script>
