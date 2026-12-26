// @vitest-environment happy-dom
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createApp, h } from 'vue'
import { createPinia } from 'pinia'
import { createMemoryHistory, createRouter, RouterView } from 'vue-router'
import LoginPage from '@/pages/auth/LoginPage.vue'
import EditorExample from '@/pages/examples/EditorExample.vue'

vi.mock('@purdia/crypto', () => ({
  secureGet: vi.fn(),
  secureSet: vi.fn(),
  secureRemove: vi.fn(),
}))

// Node's own localStorage global shadows happy-dom's.
vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {}, removeItem: () => {} })

const blank = { render: () => h('i') }

async function open(path: string) {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', name: 'dashboard', component: blank },
      { path: '/login', name: 'login', component: LoginPage },
      { path: '/register', name: 'register', component: blank },
      { path: '/forgot-password', name: 'forgot-password', component: blank },
      { path: '/editor', component: EditorExample },
      { path: '/:rest(.*)*', component: blank },
    ],
  })
  await router.push(path)
  const el = document.createElement('div')
  document.body.append(el)
  createApp({ render: () => h(RouterView) })
    .use(createPinia())
    .use(router)
    .mount(el)
  return { router, el }
}

beforeEach(() => {
  document.body.innerHTML = ''
})

describe('LoginPage', () => {
  it.each([
    ['/login', '/'],
    ['/login?redirect=/invoices/unpaid?page=2', '/invoices/unpaid?page=2'],
    ['/login?redirect=https://evil.test', '/'],
    ['/login?redirect=//evil.test', '/'],
    ['/login?redirect=/\\\\evil.test', '/'],
  ])('from %s lands on %s', async (from, to) => {
    const { router, el } = await open(from)
    const [email, password] = el.querySelectorAll('input')
    for (const [input, value] of [
      [email!, 'a@b.c'],
      [password!, 'secret'],
    ] as const) {
      input.value = value
      input.dispatchEvent(new Event('input', { bubbles: true }))
    }
    el.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }))
    await vi.waitFor(() => expect(router.currentRoute.value.path).not.toBe('/login'))
    expect(router.currentRoute.value.fullPath).toBe(to)
  })
})

describe('EditorExample', () => {
  it('renders the editors', async () => {
    const { el } = await open('/editor')
    await vi.waitFor(() => expect(el.querySelectorAll('.ProseMirror').length).toBeGreaterThan(0))
  })
})
