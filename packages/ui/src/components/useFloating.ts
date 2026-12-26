import { onMounted, onUnmounted, ref, watch, type Ref } from 'vue'

const GAP = 4
const EDGE = 8

/**
 * Position a teleported popup under its trigger, or above it when there is
 * more room there. Follows scroll and resize while the popup is mounted.
 */
export function useFloating(
  trigger: Ref<HTMLElement | undefined>,
  popup: Ref<HTMLElement | undefined>,
  options: { matchWidth?: boolean } = {},
) {
  const style = ref<Record<string, string>>({})

  function update() {
    if (!trigger.value || !popup.value) return
    const rect = trigger.value.getBoundingClientRect()
    const below = window.innerHeight - rect.bottom
    const openUp = below < popup.value.offsetHeight + GAP + EDGE && rect.top > below
    const width = options.matchWidth ? rect.width : popup.value.offsetWidth
    const left = Math.max(EDGE, Math.min(rect.left, window.innerWidth - width - EDGE))

    style.value = {
      position: 'fixed',
      left: `${left}px`,
      zIndex: '9999',
      ...(openUp
        ? { bottom: `${window.innerHeight - rect.top + GAP}px` }
        : { top: `${rect.bottom + GAP}px` }),
      ...(options.matchWidth ? { width: `${rect.width}px` } : {}),
    }
  }

  // The popup only has a size once it is in the DOM.
  watch(popup, update, { flush: 'post' })

  onMounted(() => {
    window.addEventListener('scroll', update, true)
    window.addEventListener('resize', update)
  })
  onUnmounted(() => {
    window.removeEventListener('scroll', update, true)
    window.removeEventListener('resize', update)
  })

  return style
}
