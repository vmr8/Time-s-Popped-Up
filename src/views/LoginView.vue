<template>
  <section class="startup-screen login-screen" id="login-screen" aria-label="Inicio de sesión">
    <div class="login-panel">
      <div class="login-brand">
        <i class="bi bi-windows windows-mark" aria-hidden="true"></i>
        <div><strong>Windows 2000</strong><span>Professional</span></div>
      </div>
      <div class="login-divider"></div>
      <div class="login-prompt">
        <div class="login-avatar" aria-hidden="true"><i class="bi bi-person-fill"></i></div>
        <div class="login-user"><strong>Usuario</strong><span>Haz clic en Aceptar para comenzar</span></div>
        <button type="button" class="login-accept" id="login-accept" @click="continueToWarning">Aceptar</button>
      </div>
      <p class="login-footer">Para iniciar Windows, haga clic en su nombre de usuario.</p>
    </div>
  </section>
</template>

<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

function continueToWarning() {
  router.push({ name: 'warning' })
}
</script>
