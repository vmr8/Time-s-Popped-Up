<template>
  <div class="retro-popup-content antivirus-install-content">
    <span class="popup-stamp">{{ message.stamp }}</span>
    <div class="antivirus-installer-icon" aria-hidden="true">
      <i class="bi bi-shield-lock-fill"></i>
    </div>
    <h3>{{ message.title }}</h3>
    <p>{{ message.text }}</p>
    <div class="antivirus-install-count"><strong>{{ componentsInstalled }}</strong> de 47 componentes</div>
    <div
      class="antivirus-progress-track"
      role="progressbar"
      aria-label="Instalación ficticia"
      aria-valuemin="0"
      aria-valuemax="47"
      :aria-valuenow="componentsInstalled"
    >
      <span :style="{ width: `${componentsInstalled / 47 * 100}%` }"></span>
    </div>
    <p class="antivirus-install-note">Instalación ficticia en curso…</p>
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
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps({
  message: { type: Object, required: true },
  behavior: { type: String, default: 'normal' }
})

const emit = defineEmits(['dismiss', 'title-close', 'drag-start', 'evasive-hover', 'open-antivirus'])
const componentsInstalled = ref(3)
let installTimer = null

const actionLabels = computed(() => props.message.buttons?.length ? props.message.buttons : ['Cancelar'])

function installNextComponents() {
  componentsInstalled.value = Math.min(
    componentsInstalled.value + 1 + Math.floor(Math.random() * 2),
    47
  )
  if (componentsInstalled.value === 47) {
    window.clearInterval(installTimer)
    installTimer = null
  }
}

onMounted(() => {
  installTimer = window.setInterval(installNextComponents, 1100)
})

onBeforeUnmount(() => {
  window.clearInterval(installTimer)
})
</script>
