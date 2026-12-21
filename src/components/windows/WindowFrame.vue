<template>
  <section
    ref="windowElement"
    class="window"
    :id="windowId"
    :style="{ zIndex }"
    :aria-label="title"
    @pointerdown="emit('activate')"
  >
    <header class="window-titlebar" @pointerdown="startDragging">
      <div class="window-title">
        <i class="bi" :class="icon" aria-hidden="true"></i>
        {{ title }}
      </div>
      <div class="window-controls">
        <button
          class="window-control minimize"
          type="button"
          aria-label="Minimizar ventana"
          @click="emit('minimize')"
        >
          <i class="bi bi-dash" aria-hidden="true"></i>
        </button>
        <button
          class="window-control close"
          type="button"
          aria-label="Cerrar ventana"
          @click="emit('close')"
        >
          <i class="bi bi-x" aria-hidden="true"></i>
        </button>
      </div>
    </header>
    <div class="window-body">
      <slot />
    </div>
  </section>
</template>

<script setup>
import { ref } from 'vue'
import { useDraggable } from '../../composables/useDraggable'

defineProps({
  windowId: { type: String, required: true },
  icon: { type: String, required: true },
  title: { type: String, required: true },
  zIndex: { type: Number, required: true }
})

const emit = defineEmits(['activate', 'close', 'minimize'])
const windowElement = ref(null)
const { startDragging } = useDraggable(windowElement)
</script>
