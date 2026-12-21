<template>
  <div>
    <div class="window-hero">
      <div class="hero-orb" aria-hidden="true"><i class="bi bi-windows"></i></div>
      <div>
        <h2>¡Qué bueno verte!</h2>
        <p>Windows 2000 · Professional</p>
      </div>
    </div>
    <p class="window-copy">Todo está en su sitio. Abre tus carpetas, explora Internet o simplemente disfruta de las vistas desde tu nuevo escritorio.</p>
    <div class="shortcut-grid">
      <div class="shortcut-card"><i class="icon bi bi-pc-display" aria-hidden="true"></i><small>Equipo</small></div>
      <div class="shortcut-card"><i class="icon bi bi-camera" aria-hidden="true"></i><small>Fotos</small></div>
      <div class="shortcut-card"><i class="icon bi bi-music-note-beamed" aria-hidden="true"></i><small>Música</small></div>
    </div>
    <div class="window-footer"><button class="primary" type="button" @click="emit('close')">Empezar a explorar</button></div>
  </div>
</template>

<script setup>
const emit = defineEmits(['close'])
</script>
