<template>
  <div class="paint-body">
    <div class="paint-toolbar" role="group" aria-label="Herramientas de dibujo">
      <span class="paint-prompt">Color:</span>
      <button
        v-for="color in colors"
        :key="color.value"
        class="paint-color"
        :class="{ selected: selectedColor === color.value }"
        :style="{ '--swatch-color': color.value }"
        type="button"
        :aria-label="color.label"
        :aria-pressed="String(selectedColor === color.value)"
        :title="color.label"
        @click="selectedColor = color.value"
      ></button>
      <label class="paint-size-label" for="paint-size">Grosor</label>
      <input id="paint-size" v-model.number="lineWidth" type="range" min="1" max="24" aria-label="Grosor del trazo">
      <span class="paint-size-value">{{ lineWidth }} px</span>
      <button class="paint-clear" type="button" @click="clearCanvas">Limpiar</button>
      <button class="paint-clear" type="button" @click="downloadCanvas">Descargar PNG</button>
    </div>
    <div class="paint-canvas-wrap">
      <canvas
        id="paint-canvas"
        ref="canvas"
        width="700"
        height="420"
        tabindex="0"
        aria-label="Lienzo de Paint. Dibuja con el ratón, un lápiz o el dedo."
        @pointerdown="startDrawing"
        @pointermove="draw"
        @pointerup="stopDrawing"
        @pointercancel="stopDrawing"
        @lostpointercapture="stopDrawing"
      ></canvas>
    </div>
    <div class="app-status-bar" role="status" aria-live="polite">{{ drawingStatus }}</div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'

const colors = [
  { label: 'Color negro', value: '#111111' },
  { label: 'Color rojo', value: '#d62222' },
  { label: 'Color azul', value: '#1768c4' },
  { label: 'Color verde', value: '#218c3a' },
  { label: 'Color amarillo', value: '#f0c419' }
]
const canvas = ref(null)
const selectedColor = ref(colors[0].value)
const lineWidth = ref(4)
const isDrawing = ref(false)
const drawingStatus = ref('Lienzo 700 × 420 px')
let context

onMounted(() => {
  context = canvas.value?.getContext('2d')
  if (!context) {
    drawingStatus.value = 'No se pudo iniciar el lienzo en este navegador.'
    return
  }
  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, canvas.value.width, canvas.value.height)
  context.lineCap = 'round'
  context.lineJoin = 'round'
})

function getPoint(event) {
  const bounds = canvas.value.getBoundingClientRect()
  return {
    x: (event.clientX - bounds.left) * canvas.value.width / bounds.width,
    y: (event.clientY - bounds.top) * canvas.value.height / bounds.height
  }
}

function startDrawing(event) {
  if (!context || event.button !== 0) return
  isDrawing.value = true
  canvas.value.setPointerCapture(event.pointerId)
  const point = getPoint(event)
  context.beginPath()
  context.moveTo(point.x, point.y)
  context.lineTo(point.x, point.y)
  context.strokeStyle = selectedColor.value
  context.lineWidth = lineWidth.value
  context.stroke()
}

function draw(event) {
  if (!isDrawing.value || !context) return
  const point = getPoint(event)
  context.lineTo(point.x, point.y)
  context.strokeStyle = selectedColor.value
  context.lineWidth = lineWidth.value
  context.stroke()
}

function stopDrawing() {
  if (!isDrawing.value) return
  isDrawing.value = false
  context?.closePath()
}

function clearCanvas() {
  if (!context || !canvas.value) return
  context.clearRect(0, 0, canvas.value.width, canvas.value.height)
  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, canvas.value.width, canvas.value.height)
  drawingStatus.value = 'Lienzo limpio.'
}

function downloadCanvas() {
  if (!canvas.value) return
  const link = document.createElement('a')
  link.href = canvas.value.toDataURL('image/png')
  link.download = 'Mi dibujo.png'
  link.click()
  drawingStatus.value = 'Descarga de Mi dibujo.png iniciada.'
}
</script>
