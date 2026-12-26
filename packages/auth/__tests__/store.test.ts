import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { secureRemove } from '@purdia/crypto'
import { useAuthStore, configureAuth } from '../src/store'

vi.mock('@purdia/crypto', () => ({
  secureGet: vi.fn(),
  secureSet: vi.fn(),
  secureRemove: vi.fn(),
}))

beforeEach(() => {
  vi.clearAllMocks()
  setActivePinia(createPinia())
  configureAuth({})
})

describe('auth store', () => {
  it('clearSession() signs the user out locally without calling the logout API', async () => {
    const onLogout = vi.fn()
    configureAuth({ onLogout })
    const auth = useAuthStore()
    await auth.login('a@b.c', 'x')

    auth.clearSession()

    expect(auth.isAuthenticated).toBe(false)
    expect(auth.user).toBeNull()
    expect(secureRemove).toHaveBeenCalledWith('auth_token')
    expect(onLogout).not.toHaveBeenCalled()
  })

  it('logout() signs the user out locally even when the logout API fails', async () => {
    configureAuth({ onLogout: () => Promise.reject(new Error('server down')) })
    const auth = useAuthStore()
    await auth.login('a@b.c', 'x')

    await expect(auth.logout()).rejects.toThrow('server down')

    expect(auth.isAuthenticated).toBe(false)
    expect(secureRemove).toHaveBeenCalledWith('auth_token')
  })
})
