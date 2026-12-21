import { onBeforeUnmount, unref } from 'vue'

export function useDraggable(elementRef, { bottomInset = 55, onMove, onEnd } = {}) {
  let activeHandle = null
  let element = null
  let boundary = null
  let pointerOffsetX = 0
  let pointerOffsetY = 0

  function moveElement(event) {
    if (!element || !boundary) return
    const boundaryRect = boundary.getBoundingClientRect()
    const maxLeft = Math.max(0, boundary.clientWidth - element.offsetWidth)
    const maxTop = Math.max(0, boundary.clientHeight - element.offsetHeight - bottomInset)
    const left = event.clientX - boundaryRect.left - pointerOffsetX
    const top = event.clientY - boundaryRect.top - pointerOffsetY
    element.style.left = `${Math.max(0, Math.min(maxLeft, left))}px`
    element.style.top = `${Math.max(0, Math.min(maxTop, top))}px`
    onMove?.(event, { element, boundary })
  }

  function stopDragging(event) {
    if (!activeHandle) return
    activeHandle.removeEventListener('pointermove', moveElement)
    activeHandle.removeEventListener('pointerup', stopDragging)
    activeHandle.removeEventListener('pointercancel', stopDragging)
    onEnd?.(event, { element, boundary })
    activeHandle = null
    element = null
    boundary = null
  }

  function startDragging(event) {
    if (event.button !== 0 || event.target.closest('button')) return
    element = unref(elementRef)
    boundary = element?.offsetParent ?? element?.parentElement
    if (!element || !boundary) return

    const boundaryRect = boundary.getBoundingClientRect()
    const elementRect = element.getBoundingClientRect()
    pointerOffsetX = event.clientX - elementRect.left
    pointerOffsetY = event.clientY - elementRect.top
    element.style.left = `${elementRect.left - boundaryRect.left}px`
    element.style.top = `${elementRect.top - boundaryRect.top}px`
    element.style.transform = 'none'

    activeHandle = event.currentTarget
    activeHandle.setPointerCapture(event.pointerId)
    activeHandle.addEventListener('pointermove', moveElement)
    activeHandle.addEventListener('pointerup', stopDragging)
    activeHandle.addEventListener('pointercancel', stopDragging)
  }

  onBeforeUnmount(stopDragging)

  return { startDragging }
}