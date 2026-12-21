<template>
  <aside class="popup-layer" aria-label="Ventanas emergentes">
    <PopUp
      v-for="popup in popups.popupWindows"
      :key="popup.id"
      :popup="popup"
      @close="popups.removePopup(popup.id)"
      @title-close="popups.closeByTitle(popup.id)"
    />
  </aside>
</template>

<script setup>
import { onBeforeUnmount } from 'vue'
import PopUp from './PopUp.vue'
import { useIdlePopups } from '../../composables/useIdlePopups'
import { usePopupsStore } from '../../stores/popups'

const popups = usePopupsStore()

useIdlePopups()

onBeforeUnmount(() => {
  popups.cancelAll()
})
</script>
