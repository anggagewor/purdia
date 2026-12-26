// @vitest-environment happy-dom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { createApp, h, nextTick, ref, type App, type Component } from 'vue'
import * as ui from '../src/index'

// Looked up at render time so a missing component fails its own test only.
const C = ui as unknown as Record<string, Component>

let apps: App[] = []
beforeEach(() => {
  document.body.innerHTML = ''
})
afterEach(() => {
  apps.forEach((a) => a.unmount())
  apps = []
})
function mount(render: () => unknown): HTMLElement {
  const el = document.createElement('div')
  document.body.append(el)
  const app = createApp({ render } as Component)
  app.mount(el)
  apps.push(app)
  return el
}
/** Mount a component with a working v-model. */
function model<T>(name: string, initial: T, props: Record<string, unknown> = {}, slots = {}) {
  const value = ref(initial) as { value: T }
  const el = mount(() =>
    h(
      C[name]!,
      { modelValue: value.value, 'onUpdate:modelValue': (v: T) => (value.value = v), ...props },
      slots,
    ),
  )
  return { value, el }
}
async function key(name: string, init: KeyboardEventInit = {}) {
  document.activeElement!.dispatchEvent(
    new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true, ...init }),
  )
  await nextTick()
  await nextTick()
}
async function type(input: HTMLInputElement, value: string, caret = value.length) {
  input.value = value
  input.setSelectionRange(caret, caret)
  input.dispatchEvent(new Event('input', { bubbles: true }))
  await nextTick()
}
const $ = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)

const fruits = [
  { label: 'Apel', value: 'a' },
  { label: 'Belimbing', value: 'b', disabled: true },
  { label: 'Ceri', value: 'c' },
]

describe('BaseSelect keyboard', () => {
  it.each([true, false])('picks an option without a mouse (searchable: %s)', async (searchable) => {
    const { value } = model('BaseSelect', '', { options: fruits, searchable })
    const trigger = $('[role=combobox]')!
    trigger.focus()
    await key('ArrowDown')
    expect(trigger.getAttribute('aria-expanded')).toBe('true')
    await key('ArrowDown') // skips the disabled option
    await key('Enter')
    expect(value.value).toBe('c')
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(trigger)
  })

  it('closes on Escape without closing the dialog around it', async () => {
    const outer = vi.fn()
    const el = mount(() =>
      h('div', { onKeydown: outer }, h(C.BaseSelect!, { options: fruits, searchable: false })),
    )
    el.querySelector<HTMLElement>('[role=combobox]')!.focus()
    await key('Enter')
    outer.mockClear()
    await key('Escape')
    expect($('[role=combobox]')!.getAttribute('aria-expanded')).toBe('false')
    expect(outer).not.toHaveBeenCalled()
  })

  it('keeps the highlight in a multi-select with inline options', async () => {
    const value = ref<string[]>([])
    mount(() =>
      h(C.BaseSelect!, {
        multiple: true,
        searchable: false,
        modelValue: value.value,
        options: fruits.map((f) => ({ ...f })),
        'onUpdate:modelValue': (v: string[]) => (value.value = v),
      }),
    )
    $('[role=combobox]')!.focus()
    await key('Enter')
    await key('ArrowDown')
    await key('Enter')
    await key('Enter')
    await key('Enter')
    expect(value.value).toEqual(['c'])
  })

  it('stays closed when disabled', async () => {
    model('BaseSelect', '', { options: fruits, disabled: true })
    expect($('[role=combobox]')!.tabIndex).toBe(-1)
  })
})

describe('popup placement', () => {
  it.each([
    [100, 'top'],
    [window.innerHeight - 50, 'bottom'],
  ])('a trigger at y=%i anchors the popup by its %s edge', async (y, edge) => {
    const height = vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(300)
    const rect = vi
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockReturnValue(new DOMRect(10, y, 200, 38))
    try {
      model('BaseSelect', '', { options: fruits })
      $('[role=combobox]')!.click()
      await nextTick()
      await nextTick()
      const style = $('#select-dropdown-portal, [data-select-portal]')!.style
      expect(style[edge as 'top']).not.toBe('')
      expect(style[edge === 'top' ? 'bottom' : 'top']).toBe('')
    } finally {
      height.mockRestore()
      rect.mockRestore()
    }
  })
})

describe('BaseDatePicker keyboard', () => {
  it('moves by day, week and month, then selects', async () => {
    const { value } = model('BaseDatePicker', '2026-01-31')
    const trigger = $('[role=combobox]')!
    trigger.focus()
    await key('Enter')
    expect(document.activeElement!.getAttribute('data-date')).toBe('2026-01-31')
    await key('PageDown') // clamps to the last day of February
    expect(document.activeElement!.getAttribute('data-date')).toBe('2026-02-28')
    await key('ArrowRight')
    await key('ArrowDown')
    expect(document.activeElement!.getAttribute('data-date')).toBe('2026-03-08')
    ;(document.activeElement as HTMLElement).click()
    await nextTick()
    expect(value.value).toBe('2026-03-08')
    expect(document.activeElement).toBe(trigger)
  })

  it('closes on Escape and returns focus', async () => {
    model('BaseDatePicker', '2026-01-31')
    const trigger = $('[role=combobox]')!
    trigger.focus()
    await key('Enter')
    await key('Escape')
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(trigger)
  })
})

describe('BaseDrawer', () => {
  async function open(props = {}) {
    const opener = document.createElement('button')
    document.body.append(opener)
    opener.focus()
    const { value } = model(
      'BaseDrawer',
      false,
      { title: 'Filter', ...props },
      {
        default: () => h('input', { id: 'last' }),
      },
    )
    value.value = true
    await nextTick()
    await nextTick()
    return { value, opener }
  }

  it('takes focus, keeps Tab inside, and gives focus back on Escape', async () => {
    const { value, opener } = await open()
    const dialog = $('[role=dialog]')!
    expect(dialog.contains(document.activeElement)).toBe(true)
    $('#last')!.focus()
    await key('Tab')
    expect(document.activeElement).toBe(dialog.querySelector('button'))
    await key('Escape')
    expect(value.value).toBe(false)
    expect(document.activeElement).toBe(opener)
  })

  it('does not trap focus without an overlay', async () => {
    await open({ overlay: false })
    $('#last')!.focus()
    await key('Tab')
    expect(document.activeElement).toBe($('#last'))
    expect($('[role=dialog]')!.getAttribute('aria-modal')).not.toBe('true')
  })
})

describe('BaseInput', () => {
  it('puts native attributes and listeners on the input, class on the wrapper', () => {
    const onBlur = vi.fn()
    const el = mount(() =>
      h(C.BaseInput!, { class: 'w-40', autocomplete: 'email', required: true, onBlur }),
    )
    const input = el.querySelector('input')!
    expect(input.autocomplete).toBe('email')
    expect(input.required).toBe(true)
    expect(el.firstElementChild!.classList.contains('w-40')).toBe(true)
    input.dispatchEvent(new Event('blur'))
    expect(onBlur).toHaveBeenCalledTimes(1)
  })

  it('links its label to the input', () => {
    const el = mount(() => h(C.BaseInput!, { label: 'Email' }))
    expect(el.querySelector('label')!.htmlFor).toBe(el.querySelector('input')!.id)
    expect(el.querySelector('input')!.id).not.toBe('')
  })

  it('reveals and hides the password without submitting the form', async () => {
    const submit = vi.fn((e: Event) => e.preventDefault())
    const el = mount(() =>
      h('form', { onSubmit: submit }, h(C.BaseInput!, { type: 'password', revealable: true })),
    )
    const input = el.querySelector('input')!
    const toggle = el.querySelector('button')!
    toggle.click()
    await nextTick()
    expect(input.type).toBe('text')
    toggle.click()
    await nextTick()
    expect(input.type).toBe('password')
    expect(submit).not.toHaveBeenCalled()
  })
})

describe('BaseFormField', () => {
  it.each(['BaseInput', 'BaseTextarea', 'BaseCurrencyInput'])(
    'labels %s and announces its error',
    (name) => {
      const el = mount(() =>
        h(
          C.BaseFormField!,
          { label: 'Harga', error: 'Wajib diisi', required: true },
          { default: () => h(C[name]!, { modelValue: name === 'BaseCurrencyInput' ? 1 : '' }) },
        ),
      )
      const control = el.querySelector<HTMLElement>('input, textarea')!
      expect(el.querySelector('label')!.htmlFor).toBe(control.id)
      expect(control.getAttribute('aria-invalid')).toBe('true')
      const message = document.getElementById(control.getAttribute('aria-describedby')!)!
      expect(message.textContent).toContain('Wajib diisi')
      expect(el.querySelector('label')!.textContent).toContain('*')
    },
  )

  it('gives native controls the id through the slot', () => {
    const el = mount(() =>
      h(
        C.BaseFormField!,
        { label: 'Catatan', hint: 'Opsional' },
        { default: ({ id }: { id: string }) => h('textarea', { id }) },
      ),
    )
    expect(el.querySelector('label')!.htmlFor).toBe(el.querySelector('textarea')!.id)
    expect(el.textContent).toContain('Opsional')
  })
})

describe('BaseConfirmDialog', () => {
  const button = (text: string) =>
    [...document.querySelectorAll('button')].find((b) => b.textContent!.trim() === text)!

  async function open(props = {}) {
    const onConfirm = vi.fn()
    const onCancel = vi.fn()
    const { value } = model('BaseConfirmDialog', false, {
      title: 'Hapus client?',
      message: 'Tidak bisa dibatalkan.',
      confirmText: 'Hapus',
      onConfirm,
      onCancel,
      ...props,
    })
    value.value = true
    await nextTick()
    await nextTick()
    return { value, onConfirm, onCancel }
  }

  it('emits confirm and leaves closing to the parent', async () => {
    const { value, onConfirm, onCancel } = await open()
    expect(document.body.textContent).toContain('Tidak bisa dibatalkan.')
    button('Hapus').click()
    expect(onConfirm).toHaveBeenCalledTimes(1)
    expect(onCancel).not.toHaveBeenCalled()
    expect(value.value).toBe(true)
  })

  it.each(['button', 'Escape'])('cancels through %s', async (how) => {
    const { value, onConfirm, onCancel } = await open()
    if (how === 'button') button('Cancel').click()
    else await key('Escape')
    expect(value.value).toBe(false)
    expect(onCancel).toHaveBeenCalledTimes(1)
    expect(onConfirm).not.toHaveBeenCalled()
  })

  it('cannot be dismissed or confirmed twice while loading', async () => {
    const { value, onConfirm } = await open({ loading: true })
    await key('Escape')
    button('Hapus').click()
    button('Cancel').click()
    expect(value.value).toBe(true)
    expect(onConfirm).not.toHaveBeenCalled()
  })
})

describe('BaseCurrencyInput', () => {
  it('formats while typing and emits a number', async () => {
    const { value, el } = model<number | null>('BaseCurrencyInput', null)
    const input = el.querySelector('input')!
    await type(input, '1500000')
    expect(input.value).toBe('1.500.000')
    expect(value.value).toBe(1500000)
    expect(el.textContent).toContain('Rp')
  })

  it.each([
    ['', '', null],
    ['12a3', '123', 123],
    ['007', '7', 7],
    ['-2500', '-2.500', -2500],
    ['Rp 1.500.000,00', '1.500.000', 1500000],
    ['99999999999999999999', '999.999.999.999.999', 999999999999999],
  ])('turns %j into %j', async (raw, shown, expected) => {
    const { value, el } = model<number | null>('BaseCurrencyInput', 50)
    const input = el.querySelector('input')!
    await type(input, raw)
    expect(input.value).toBe(shown)
    expect(value.value).toBe(expected)
  })

  it('keeps a half-typed decimal', async () => {
    const props = { currency: 'USD', locale: 'en-US', decimals: 2 }
    const { value, el } = model<number | null>('BaseCurrencyInput', null, props)
    const input = el.querySelector('input')!
    await type(input, '1234.')
    expect(input.value).toBe('1,234.')
    await type(input, '1,234.567')
    expect(input.value).toBe('1,234.56')
    expect(value.value).toBe(1234.56)
  })

  it('keeps the caret next to the digit being edited', async () => {
    const { el } = model<number | null>('BaseCurrencyInput', 1000)
    const input = el.querySelector('input')!
    await type(input, '19.000', 2) // typed 9 after the 1 in 1.000
    expect(input.value).toBe('19.000')
    expect(input.selectionStart).toBe(2)
    await type(input, '195.000', 3)
    await type(input, '1953.000', 4)
    expect(input.value).toBe('1.953.000')
    expect(input.selectionStart).toBe(5)
  })

  it('follows changes from outside', async () => {
    const { value, el } = model<number | null>('BaseCurrencyInput', 1000)
    value.value = 2500000
    await nextTick()
    expect(el.querySelector('input')!.value).toBe('2.500.000')
    value.value = null
    await nextTick()
    expect(el.querySelector('input')!.value).toBe('')
  })
})

describe('BaseDescriptionList', () => {
  it('renders terms, falls back for empty values, keeps zero, and takes slots', () => {
    const el = mount(() =>
      h(
        C.BaseDescriptionList!,
        {
          items: [
            { label: 'Nama', value: 'Angga' },
            { label: 'Stok', value: 0 },
            { label: 'Email', value: null },
            { key: 'status', label: 'Status', value: 'aktif' },
          ],
        },
        { status: ({ item }: { item: { value: string } }) => h('b', item.value.toUpperCase()) },
      ),
    )
    expect([...el.querySelectorAll('dt')].map((e) => e.textContent!.trim())).toEqual([
      'Nama',
      'Stok',
      'Email',
      'Status',
    ])
    expect([...el.querySelectorAll('dd')].map((e) => e.textContent!.trim())).toEqual([
      'Angga',
      '0',
      '—',
      'AKTIF',
    ])
  })
})

describe('BaseOtpInput', () => {
  it('accepts a pasted code, digits only, and reports completion once', async () => {
    const onComplete = vi.fn()
    const { value, el } = model('BaseOtpInput', '', { length: 4, onComplete })
    const input = el.querySelector('input')!
    expect(input.autocomplete).toBe('one-time-code')
    await type(input, '12')
    expect(onComplete).not.toHaveBeenCalled()
    await type(input, '12-3x45')
    expect(value.value).toBe('1234')
    expect(input.value).toBe('1234')
    expect(onComplete).toHaveBeenCalledExactlyOnceWith('1234')
    expect([...el.querySelectorAll('[data-otp-box]')].map((b) => b.textContent!.trim())).toEqual([
      '1',
      '2',
      '3',
      '4',
    ])
  })
})

describe('BaseRadioGroup', () => {
  it('shares one native name so arrow keys work, and updates the value', async () => {
    const { value, el } = model('BaseRadioGroup', 'a', { label: 'Buah', options: fruits })
    const radios = [...el.querySelectorAll('input')]
    expect(new Set(radios.map((r) => r.name)).size).toBe(1)
    expect(radios[0]!.name).not.toBe('')
    expect(radios.map((r) => r.disabled)).toEqual([false, true, false])
    radios[2]!.click()
    await nextTick()
    expect(value.value).toBe('c')
    const group = el.querySelector('[role=radiogroup]')!
    expect(document.getElementById(group.getAttribute('aria-labelledby')!)!.textContent).toContain(
      'Buah',
    )
  })
})

describe('BaseCheckboxGroup', () => {
  it('toggles values in the array and shows its error', async () => {
    const { value, el } = model<string[]>('BaseCheckboxGroup', ['a'], {
      label: 'Buah',
      options: fruits,
      error: 'Pilih minimal dua',
    })
    const boxes = [...el.querySelectorAll('input')]
    boxes[2]!.click()
    await nextTick()
    expect(value.value).toEqual(['a', 'c'])
    boxes[0]!.click()
    await nextTick()
    expect(value.value).toEqual(['c'])
    expect(el.querySelector('[role=group]')!.getAttribute('aria-describedby')).toBeTruthy()
    expect(el.textContent).toContain('Pilih minimal dua')
  })
})
