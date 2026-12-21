<template>
  <section class="startup-screen warning-screen" id="warning-screen" aria-label="Aviso sobre la pieza">
    <div class="warning-panel">
      <i class="bi bi-info-circle-fill" aria-hidden="true"></i>
      <h1>Antes de entrar</h1>
      <p>Esta pieza usa sonido y muchas ventanas emergentes</p>
      <button type="button" class="login-accept" id="enter-experience" @click="enterDesktop">Entrar</button>
    </div>
  </section>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { initializeMessengerAudio } from '../composables/useAudio'

const router = useRouter()

function enterDesktop() {
  initializeMessengerAudio(false)
  router.push({ name: 'desktop' })
}
</script>
