<template>
  <div class="retro-popup-content popup-dating-content">
    <svg
      class="dating-lips"
      viewBox="0 0 400 240"
      role="img"
      aria-label="Ilustración de unos labios"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient :id="`${lipsId}-base`" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#8f002d" />
          <stop offset="48%" stop-color="#e20b46" />
          <stop offset="100%" stop-color="#ff4f91" />
        </linearGradient>
        <linearGradient :id="`${lipsId}-upper`" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#b40032" />
          <stop offset="52%" stop-color="#f01650" />
          <stop offset="100%" stop-color="#ff679c" />
        </linearGradient>
        <linearGradient :id="`${lipsId}-lower`" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#b9003b" />
          <stop offset="52%" stop-color="#ef174f" />
          <stop offset="100%" stop-color="#ff6a9f" />
        </linearGradient>
        <filter :id="`${lipsId}-shadow`" x="-20%" y="-20%" width="140%" height="160%">
          <feDropShadow dx="0" dy="7" stdDeviation="7" flood-color="#3b0018" flood-opacity=".56" />
        </filter>
      </defs>
      <g :filter="`url(#${lipsId}-shadow)`">
        <path
          d="M32 119 C74 87 113 62 151 64 C173 65 187 79 200 88 C213 79 227 65 249 64 C287 62 326 87 368 119 Q375 123 367 129 C329 171 289 205 249 212 C226 216 211 205 200 197 C189 205 174 216 151 212 C111 205 71 171 33 129 Q25 123 32 119 Z"
          :fill="`url(#${lipsId}-base)`"
        />
      </g>
      <path
        d="M32 119 C74 87 113 62 151 64 C173 65 187 79 200 88 C213 79 227 65 249 64 C287 62 326 87 368 119 Q373 122 367 124 C328 122 291 125 250 131 C226 135 212 132 200 125 C188 132 174 135 150 131 C109 125 72 122 33 124 Q27 122 32 119 Z"
        :fill="`url(#${lipsId}-upper)`"
      />
      <path
        d="M33 124 C72 122 109 127 150 132 C174 135 188 130 200 125 C212 130 226 135 250 132 C291 127 328 122 367 124 C333 163 291 198 249 207 C226 212 212 201 200 193 C188 201 174 212 151 207 C109 198 67 163 33 124 Z"
        :fill="`url(#${lipsId}-lower)`"
      />
      <path
        d="M34 122 C80 118 119 117 157 120 C178 121 190 125 200 126 C210 125 222 121 243 120 C281 117 320 118 366 122"
        fill="none"
        stroke="#62001e"
        stroke-linecap="round"
        stroke-width="7"
      />
      <path
        d="M96 158 C126 178 158 191 184 190 C191 190 196 187 200 184 C204 187 209 190 216 190 C242 191 274 178 304 158 C282 184 251 199 225 201 C214 202 206 197 200 192 C194 197 186 202 175 201 C149 199 118 184 96 158 Z"
        fill="#fff"
        opacity=".36"
      />
    </svg>
    <span class="popup-stamp">¡SOLTEROS CERCA DE TI!</span>
    <h3 class="dating-headline">¡CONOCE CHICAS CERCA DE TI!</h3>
    <p class="dating-subtitle">Solteras en tu zona esperando saludarte</p>
    <div class="dating-free-sticker"><span>¡100%<br>GRATIS!</span></div>
    <div class="dating-social-proof">
      <strong>12.847 solteros conectados ahora</strong>
      <span class="dating-online"><span class="dating-online-dot" aria-hidden="true"></span> ONLINE</span>
    </div>
    <ul class="dating-profiles" aria-label="Perfiles ficticios de personas adultas">
      <li class="dating-profile">
        <i class="bi bi-person-circle" aria-hidden="true"></i>
        <span class="dating-profile-details"><strong>Laura, 27</strong><small>a 2 km</small></span>
        <button type="button" @click="emit('dismiss')">Saludar</button>
      </li>
      <li class="dating-profile">
        <i class="bi bi-person-circle" aria-hidden="true"></i>
        <span class="dating-profile-details"><strong>Marta, 31</strong><small>a 5 km</small></span>
        <button type="button" @click="emit('dismiss')">Saludar</button>
      </li>
      <li class="dating-profile">
        <i class="bi bi-person-circle" aria-hidden="true"></i>
        <span class="dating-profile-details"><strong>Noa, 25</strong><small>a 1 km</small></span>
        <button type="button" @click="emit('dismiss')">Saludar</button>
      </li>
    </ul>
    <div class="dating-chat-bubble">
      <strong>Laura</strong>
      <p>Hola, ¿estás ahí? ;)</p>
    </div>
    <p class="dating-personalization">
      Anuncio personalizado según tu actividad reciente: has ignorado {{ ignoredMessageCount }} mensajes
    </p>
    <p class="dating-countdown">Oferta válida: <time>{{ formattedCountdown }}</time></p>
    <label class="dating-terms">
      <input type="checkbox" checked>
      <span>Acepto los términos</span>
    </label>
    <div class="retro-popup-actions dating-final-actions">
      <button type="button" @click="emit('dismiss')">¡CONOCER GENTE!</button>
      <button type="button" @click="emit('dismiss')">No, gracias</button>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, useId } from 'vue'
import { useSessionStore } from '../../../stores/session'

defineProps({
  message: { type: Object, required: true },
  behavior: { type: String, default: 'normal' }
})

const emit = defineEmits(['dismiss', 'title-close', 'drag-start', 'evasive-hover', 'open-antivirus'])
const lipsId = useId()
const session = useSessionStore()
const ignoredMessageCount = computed(() => session.currentMessageIndex)
const secondsRemaining = ref(9 * 60 + 59)
const formattedCountdown = computed(() => {
  const minutes = Math.floor(secondsRemaining.value / 60).toString().padStart(2, '0')
  const seconds = (secondsRemaining.value % 60).toString().padStart(2, '0')
  return `${minutes}:${seconds}`
})
let countdownTimer = null

function tickCountdown() {
  if (secondsRemaining.value <= 1) {
    secondsRemaining.value = 0
    window.clearInterval(countdownTimer)
    countdownTimer = null
    return
  }
  secondsRemaining.value -= 1
}

onMounted(() => {
  countdownTimer = window.setInterval(tickCountdown, 1000)
})

onBeforeUnmount(() => {
  window.clearInterval(countdownTimer)
})
</script>
