<template>
  <section
    ref="popupElement"
    class="retro-popup"
    :class="popupClasses"
    :style="{ left: `${popup.left}px`, top: `${popup.top}px`, zIndex: popup.zIndex }"
    role="dialog"
    :aria-label="popup.message.title"
    @pointerdown="popups.bringPopupToFront(popup.id)"
  >
    <header v-if="popupTemplateName !== 'banner'" class="retro-popup-titlebar" @pointerdown="startDragging">
      <span><i class="bi bi-star-fill" aria-hidden="true"></i> {{ popup.message.stamp || 'Mensaje importante' }} <i class="bi bi-star-fill" aria-hidden="true"></i></span>
      <button
        type="button"
        aria-label="Cerrar ventana emergente"
        :class="{ 'popup-close-trap': popup.behavior === 'trap' }"
        @click="popups.closeByTitle(popup.id)"
        @pointerenter="moveEvasivePopup"
      >
        <i class="bi bi-x" aria-hidden="true"></i>
      </button>
    </header>
    <component
      :is="popupTemplate"
      :message="popup.message"
      :behavior="popup.behavior"
      @dismiss="popups.removePopup(popup.id)"
      @title-close="popups.closeByTitle(popup.id)"
      @drag-start="startDragging"
      @evasive-hover="moveEvasivePopup"
      @open-antivirus="popups.openAntivirus(popup.id)"
    />
  </section>
</template>

<script setup>
import { computed, nextTick, onMounted, ref } from 'vue'
import { useDraggable } from '../../composables/useDraggable'
import { usePopupsStore } from '../../stores/popups'
import AntivirusInstallTemplate from './templates/AntivirusInstallTemplate.vue'
import AntivirusNoviaTemplate from './templates/AntivirusNoviaTemplate.vue'
import AntivirusScanTemplate from './templates/AntivirusScanTemplate.vue'
import AntivirusSecurityTemplate from './templates/AntivirusSecurityTemplate.vue'
import AntivirusToastTemplate from './templates/AntivirusToastTemplate.vue'
import BannerTemplate from './templates/BannerTemplate.vue'
import BlackTemplate from './templates/BlackTemplate.vue'
import ClickbaitTemplate from './templates/ClickbaitTemplate.vue'
import ClassicTemplate from './templates/ClassicTemplate.vue'
import DatingTemplate from './templates/DatingTemplate.vue'
import DialogTemplate from './templates/DialogTemplate.vue'
import IETemplate from './templates/IETemplate.vue'
import StopTemplate from './templates/StopTemplate.vue'

const popupTemplates = {
  classic: ClassicTemplate,
  dialog: DialogTemplate,
  ie: IETemplate,
  banner: BannerTemplate,
  award: BannerTemplate,
  black: BlackTemplate,
  stop: StopTemplate,
  clickbait: ClickbaitTemplate,
  dating: DatingTemplate,
  'antivirus-scan': AntivirusScanTemplate,
  'antivirus-security': AntivirusSecurityTemplate,
  'antivirus-toast': AntivirusToastTemplate,
  'antivirus-install': AntivirusInstallTemplate,
  'antivirus-novia': AntivirusNoviaTemplate
}

const props = defineProps({
  popup: { type: Object, required: true }
})

const popups = usePopupsStore()
const popupElement = ref(null)
const popupTemplateName = computed(() => {
  const name = props.popup.message.template || 'classic'
  return name === 'award' ? 'banner' : name
})
const popupTemplate = computed(() => {
  const template = popupTemplates[popupTemplateName.value]
  if (!template) throw new Error(`Plantilla de pop-up desconocida: ${popupTemplateName.value}`)
  return template
})
const popupClasses = computed(() => [
  `popup-skin-${props.popup.message.skin || 'yellow'}`,
  `popup-size-${props.popup.message.size || 'medium'}`,
  `popup-layout-${props.popup.message.layout || 'classic'}`,
  `popup-template-${popupTemplateName.value}`,
  { 'popup-evasive': props.popup.behavior === 'evasive' }
])

function isOverRecycleBin(event) {
  const recycleBin = document.querySelector('.desktop-icon[aria-label="Abrir Papelera de reciclaje"]')
  if (!recycleBin) return false
  const bounds = recycleBin.getBoundingClientRect()
  return event.clientX >= bounds.left
    && event.clientX <= bounds.right
    && event.clientY >= bounds.top
    && event.clientY <= bounds.bottom
}

function updateRecycleTarget(event) {
  const recycleBin = document.querySelector('.desktop-icon[aria-label="Abrir Papelera de reciclaje"]')
  recycleBin?.classList.toggle('drop-target', isOverRecycleBin(event))
}

function finishDragging(event, { element }) {
  const recycleBin = document.querySelector('.desktop-icon[aria-label="Abrir Papelera de reciclaje"]')
  const droppedInRecycleBin = event?.type === 'pointerup' && isOverRecycleBin(event)
  recycleBin?.classList.remove('drop-target')
  if (droppedInRecycleBin) {
    popups.removePopup(props.popup.id)
    return
  }
  if (element) {
    popups.updatePopupPosition(
      props.popup.id,
      Number.parseFloat(element.style.left) || 0,
      Number.parseFloat(element.style.top) || 0
    )
  }
}

const { startDragging } = useDraggable(popupElement, {
  bottomInset: 8,
  onMove: updateRecycleTarget,
  onEnd: finishDragging
})

function moveEvasivePopup() {
  const popup = popupElement.value
  const layer = popup?.parentElement
  if (!popup || !layer) return
  popups.moveEvasivePopup(
    props.popup.id,
    popup.offsetWidth,
    popup.offsetHeight,
    layer.clientWidth,
    layer.clientHeight
  )
}

onMounted(async () => {
  await nextTick()
  popups.positionPopup(props.popup.id, popupElement.value, popupElement.value?.parentElement)
})
</script>
