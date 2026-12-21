<template>
  <section class="startup-screen boot-screen" id="boot-screen" aria-label="Arranque de Windows 2000">
    <div class="boot-content">
      <i class="bi bi-windows windows-mark" aria-hidden="true"></i>
      <h1>Microsoft<small>Windows 2000 Professional</small></h1>
      <div class="boot-progress" role="progressbar" aria-label="Arrancando Windows" aria-valuemin="0" aria-valuemax="100">
        <div class="boot-progress-track"><span></span></div>
      </div>
      <p>Iniciando Windows...</p>
    </div>
  </section>
</template>

<script setup>
import { onBeforeUnmount, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
let bootTimer

onMounted(() => {
  document.documentElement.classList.add('loading-cursor')
  bootTimer = window.setTimeout(() => {
    router.replace({ name: 'login' })
  }, 2700)
})

onBeforeUnmount(() => {
  window.clearTimeout(bootTimer)
  document.documentElement.classList.remove('loading-cursor')
})
</script>
