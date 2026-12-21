<template>
  <div class="retro-popup-content antivirus-scan-content">
    <span class="popup-stamp">{{ message.stamp }}</span>
    <h3>{{ message.title }}</h3>
    <p>{{ message.text }}</p>
    <div class="antivirus-scan-file" aria-live="polite">{{ currentFile }}</div>
    <div
      class="antivirus-progress-track"
      role="progressbar"
      aria-label="Análisis de seguridad ficticio"
      aria-valuemin="0"
      aria-valuemax="100"
      :aria-valuenow="progress"
    >
      <span :style="{ width: `${progress}%` }"></span>
    </div>
    <p class="antivirus-scan-count">Amenazas detectadas: <strong>{{ threatCount }}</strong></p>
    <p class="antivirus-scan-result" role="status">{{ scanResult }}</p>
    <div class="retro-popup-actions">
      <button type="button" :disabled="cleanRequested" @click="requestClean">
        Limpiar ahora
      </button>
      <button type="button" @click="emit('dismiss')">Cerrar</button>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

defineProps({
  message: { type: Object, required: true },
  behavior: { type: String, default: 'normal' }
})
const emit = defineEmits(['dismiss', 'title-close', 'drag-start', 'evasive-hover', 'open-antivirus'])

const files = [
  'C:\\WINDOWS\\SYSTEM\\mapi32.dll',
  'C:\\ARCHIVOS\\MSN\\contactos.dat',
  'C:\\WINDOWS\\TEMP\\amor.tmp',
  'C:\\MIS DOCUMENTOS\\respuesta.txt'
]
const progress = ref(12)
const currentFile = ref(`Analizando: ${files[0]}`)
const scanResult = ref('')
const cleanRequested = ref(false)
const threatCount = computed(() => 1 + Math.floor(progress.value / 18))
let scanTimer = null

function scanNextFile() {
  progress.value = Math.min(progress.value + 7, 100)
  currentFile.value = `Analizando: ${files[Math.floor(Math.random() * files.length)]}`
  if (progress.value === 100) {
    window.clearInterval(scanTimer)
    scanTimer = null
  }
}

function requestClean() {
  scanResult.value = 'Error: requiere versión PRO'
  cleanRequested.value = true
}

onMounted(() => {
  scanTimer = window.setInterval(scanNextFile, 1000)
})

onBeforeUnmount(() => {
  window.clearInterval(scanTimer)
})
</script>
