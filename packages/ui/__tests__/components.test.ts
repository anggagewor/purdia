// @vitest-environment happy-dom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { createApp, h, nextTick, ref, type App, type Component } from 'vue'
import {
  BaseCommandPalette,
  BaseDatePicker,
  BaseFileUpload,
  BaseNumberInput,
  BasePagination,
  BaseSelect,
  BaseTable,
  BaseTabs,
} from '../src/index'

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
function fire(el: Element, type: string) {
  el.dispatchEvent(new Event(type, { bubbles: true, cancelable: true }))
}
function type(input: HTMLInputElement, value: string) {
  input.value = value
  fire(input, 'input')
}
const settle = (ms = 0) => new Promise((r) => setTimeout(r, ms))

describe('BasePagination', () => {
  it.each([
    [1, ['1', '2', '…', '10']],
    [3, ['1', '2', '3', '4', '…', '10']],
    [5, ['1', '…', '4', '5', '6', '…', '10']],
    [8, ['1', '…', '7', '8', '9', '10']],
    [10, ['1', '…', '9', '10']],
  ])('lists each page once on page %i of 10', (currentPage, expected) => {
    const el = mount(() => h(BasePagination, { currentPage, totalPages: 10 }))
    const labels = [...el.querySelectorAll('nav button:not([aria-label]), nav span')]
    expect(labels.map((e) => e.textContent!.trim())).toEqual(expected)
  })
})

describe('BaseNumberInput', () => {
  function setup(start: number) {
    const value = ref(start)
    const el = mount(() =>
      h(BaseNumberInput, {
        modelValue: value.value,
        min: 10,
        max: 99,
        'onUpdate:modelValue': (v: number) => (value.value = v),
      }),
    )
    return { value, input: el.querySelector('input')! }
  }

  it('lets the user type 25 when min is 10', async () => {
    const { value, input } = setup(50)
    type(input, '2')
    await nextTick()
    type(input, input.value + '5')
    await nextTick()
    expect(value.value).toBe(25)
  })

  it('clamps when the user leaves the field', async () => {
    const { value, input } = setup(50)
    type(input, '2')
    fire(input, 'change')
    await nextTick()
    expect(value.value).toBe(10)
    expect(input.value).toBe('10')
  })

  it('restores the current value when the field is left empty', async () => {
    const { value, input } = setup(50)
    type(input, '')
    fire(input, 'change')
    await nextTick()
    expect(value.value).toBe(50)
    expect(input.value).toBe('50')
  })
})

describe('BaseTable', () => {
  it('keeps the same row expanded after sorting', async () => {
    const data = [
      { name: 'A', qty: 2 },
      { name: 'B', qty: 1 },
    ]
    const el = mount(() =>
      h(
        BaseTable,
        {
          columns: [
            { key: 'name', label: 'Name' },
            { key: 'qty', label: 'Qty', sortable: true },
          ],
          data,
          expandable: true,
        },
        { expanded: ({ row }: { row: Record<string, unknown> }) => h('b', String(row.name)) },
      ),
    )
    el.querySelector<HTMLElement>('tbody tr')!.click()
    await nextTick()
    ;[...el.querySelectorAll<HTMLElement>('th')].pop()!.click()
    await nextTick()
    expect([...el.querySelectorAll('b')].map((b) => b.textContent)).toEqual(['A'])
  })
})

describe('BaseDatePicker', () => {
  const originalTz = process.env.TZ
  afterEach(() => {
    process.env.TZ = originalTz
  })

  it('opens the time picker on the current time', async () => {
    const value = ref('14:30:00')
    const el = mount(() =>
      h(BaseDatePicker, {
        mode: 'time',
        modelValue: value.value,
        'onUpdate:modelValue': (v: string | [string, string]) => (value.value = v as string),
      }),
    )
    el.querySelector<HTMLElement>('.cursor-pointer')!.click()
    await nextTick()
    const popup = document.querySelector('[data-datepicker-portal]')!
    expect([...popup.querySelectorAll('input')].map((i) => i.value)).toEqual(['14', '30'])
    ;[...popup.querySelectorAll('button')].pop()!.click()
    expect(value.value).toBe('14:30:00')
  })

  it('shows the same calendar day west of UTC', () => {
    process.env.TZ = 'America/New_York'
    const single = mount(() => h(BaseDatePicker, { modelValue: '2026-01-05' }))
    const range = mount(() =>
      h(BaseDatePicker, { mode: 'range', modelValue: ['2026-01-05', '2026-01-07'] }),
    )
    expect(single.textContent).toContain('2026-01-05')
    expect(range.textContent).toContain('2026-01-05 → 2026-01-07')
  })
})

describe('controls inside a form', () => {
  it('do not submit it', async () => {
    const submit = vi.fn((e: Event) => e.preventDefault())
    const el = mount(() =>
      h('form', { onSubmit: submit }, [
        h(BaseDatePicker, { modelValue: '2026-01-05' }),
        h(BaseSelect, { modelValue: 'a', options: [{ label: 'A', value: 'a' }] }),
        h(BaseSelect, { modelValue: ['a'], multiple: true, options: [{ label: 'A', value: 'a' }] }),
        h(BaseTabs, { tabs: [{ key: 'one', label: 'One' }] }),
        h(BasePagination, { currentPage: 1, totalPages: 3 }),
      ]),
    )
    const buttons = [...el.querySelectorAll('button')]
    expect(buttons.length).toBeGreaterThan(6)
    buttons.forEach((b) => b.click())
    await nextTick()
    expect(submit).not.toHaveBeenCalled()
  })
})

describe('BaseCommandPalette', () => {
  it('shows labels with special characters intact while searching', async () => {
    const open = ref(false)
    mount(() =>
      h(BaseCommandPalette, { modelValue: open.value, items: [{ id: '1', label: 'R&D <Team>' }] }),
    )
    open.value = true
    await settle()
    for (const query of ['a', '&', '<t']) {
      type(document.querySelector('input')!, query)
      await nextTick()
      const option = document.querySelector('[role=option]')!
      expect(option.textContent!.trim()).toBe('R&D <Team>')
      expect(option.querySelector('mark')!.textContent!.toLowerCase()).toBe(query)
    }
  })
})

describe('BaseFileUpload', () => {
  type Context = { onProgress: (percent: number) => void; signal: AbortSignal }

  function setup(props: Record<string, unknown> = {}) {
    const uploads: (Context & { file: File; resolve: () => void; reject: (e: unknown) => void })[] =
      []
    const uploader = (file: File, ctx: Context) =>
      new Promise<void>((resolve, reject) => uploads.push({ file, ...ctx, resolve, reject }))
    const el = mount(() => h(BaseFileUpload, { uploader, ...props }))
    return { el, uploads }
  }
  function pick(el: HTMLElement, ...files: File[]) {
    const input = el.querySelector('input')!
    Object.defineProperty(input, 'files', { value: files, configurable: true })
    fire(input, 'change')
  }
  const file = new File(['x'], 'a.txt', { type: 'text/plain' })

  it('reports real progress and success from the uploader', async () => {
    const { el, uploads } = setup()
    pick(el, file)
    await nextTick()
    expect(uploads[0]!.file.name).toBe('a.txt')

    uploads[0]!.onProgress(40)
    await nextTick()
    expect(el.textContent).toContain('40%')

    uploads[0]!.resolve()
    await settle()
    expect(el.querySelector('.text-emerald-500')).not.toBeNull()
  })

  it('shows the server error and can retry', async () => {
    const { el, uploads } = setup()
    pick(el, file)
    uploads[0]!.reject({ message: 'Disk penuh', status: 500 })
    await settle()
    expect(el.textContent).toContain('Disk penuh')

    const retry = [...el.querySelectorAll('button')].find((b) => b.textContent!.includes('Retry'))!
    retry.click()
    await nextTick()
    expect(uploads).toHaveLength(2)
  })

  it('aborts the request on cancel and ignores its late result', async () => {
    const { el, uploads } = setup()
    pick(el, file)
    await nextTick()
    el.querySelector<HTMLElement>('[title=Cancel]')!.click()
    expect(uploads[0]!.signal.aborted).toBe(true)
    uploads[0]!.resolve()
    await settle()
    expect(el.textContent).toContain('Dibatalkan')
  })

  it('aborts the replaced upload in single-file mode', async () => {
    const { el, uploads } = setup()
    pick(el, file)
    pick(el, new File(['y'], 'b.txt', { type: 'text/plain' }))
    await nextTick()
    expect(uploads.map((u) => u.signal.aborted)).toEqual([true, false])
  })

  it('never uploads a file that failed validation, not even on retry', async () => {
    const { el, uploads } = setup({ accept: 'image/*' })
    pick(el, file)
    await nextTick()
    const retry = [...el.querySelectorAll('button')].find((b) => b.textContent!.includes('Retry'))
    retry?.click()
    await nextTick()
    expect(uploads).toHaveLength(0)
    expect(el.textContent).toContain('Tipe file tidak didukung')
  })

  it('still simulates progress without an uploader', async () => {
    vi.useFakeTimers()
    try {
      const { el } = setup({ uploader: undefined })
      pick(el, file)
      await vi.advanceTimersByTimeAsync(7000)
      expect(el.querySelector('.text-emerald-500')).not.toBeNull()
    } finally {
      vi.useRealTimers()
    }
  })
})
