import { nextTick, onBeforeUnmount, watch, type Ref } from 'vue'

const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'textarea:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ')

function focusable(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (el) => el.tabIndex >= 0,
  )
}

/** Keep Tab and Shift+Tab inside the container. */
export function trapTab(e: KeyboardEvent, container: HTMLElement | null | undefined) {
  if (e.key !== 'Tab' || !container) return
  const items = focusable(container)
  const first = items[0]
  const last = items[items.length - 1]
  if (!first || !last) {
    e.preventDefault()
  } else if (e.shiftKey && document.activeElement === first) {
    e.preventDefault()
    last.focus()
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault()
    first.focus()
  }
}

/** Move focus into a dialog when it opens and back to the opener when it closes. */
export function useDialogFocus(isOpen: () => boolean, dialog: Ref<HTMLElement | null>) {
  let opener: HTMLElement | null = null

  watch(isOpen, async (open) => {
    if (open) {
      opener = document.activeElement as HTMLElement | null
      await nextTick()
      if (dialog.value) (focusable(dialog.value)[0] ?? dialog.value).focus()
    } else {
      opener?.focus()
      opener = null
    }
  })

  onBeforeUnmount(() => opener?.focus())
}
