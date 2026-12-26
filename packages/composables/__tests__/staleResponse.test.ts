import { describe, it, expect, vi } from 'vitest'
import { nextTick } from 'vue'
import type { ApiResponse } from '@purdia/http'
import { useApi } from '../src/useApi'
import { usePagination, type PaginationParams } from '../src/usePagination'

/** A fetcher whose responses are settled by hand, in any order. */
function manualFetcher<T>() {
  const calls: { args: unknown[]; resolve: (v: T) => void; reject: (e: unknown) => void }[] = []
  const fetcher = (...args: unknown[]) =>
    new Promise<T>((resolve, reject) => calls.push({ args, resolve, reject }))
  return { calls, fetcher }
}
const page = (...rows: string[]): ApiResponse<string[]> => ({ data: rows })
const settle = () => new Promise((r) => setTimeout(r))

describe('out-of-order responses', () => {
  it('useApi keeps the newest result and stays loading until it arrives', async () => {
    const { calls, fetcher } = manualFetcher<string>()
    const { data, loading, execute } = useApi<string>(fetcher)
    execute('old')
    execute('new')

    calls[0]!.resolve('old')
    await settle()
    expect(data.value).toBeNull()
    expect(loading.value).toBe(true)

    calls[1]!.resolve('new')
    await settle()
    expect(data.value).toBe('new')
    expect(loading.value).toBe(false)
  })

  it('useApi ignores an error from an older request', async () => {
    const { calls, fetcher } = manualFetcher<string>()
    const { data, error, execute } = useApi<string>(fetcher)
    execute('old')
    execute('new')
    calls[1]!.resolve('new')
    calls[0]!.reject({ message: 'late', status: 500 })
    await settle()
    expect(data.value).toBe('new')
    expect(error.value).toBeNull()
  })

  it('usePagination keeps the newest result', async () => {
    const { calls, fetcher } = manualFetcher<ApiResponse<string[]>>()
    const onSuccess = vi.fn()
    const list = usePagination<string>(fetcher, { immediate: false, onSuccess })
    list.fetch()
    list.fetch()
    calls[1]!.resolve(page('new'))
    calls[0]!.resolve(page('old'))
    await settle()
    expect(list.data.value).toEqual(['new'])
    expect(onSuccess).toHaveBeenCalledTimes(1)
  })
})

describe('usePagination page changes', () => {
  function setup() {
    const pages: number[] = []
    const list = usePagination<string>(
      async (p: PaginationParams) => {
        pages.push(p.page)
        return page()
      },
      { immediate: false, searchDebounce: 0 },
    )
    return { pages, list }
  }

  it('fetches when currentPage changes through v-model', async () => {
    const { pages, list } = setup()
    list.currentPage.value = 4
    await nextTick()
    expect(pages).toEqual([4])
  })

  it('fetches once for goToPage, perPage and search', async () => {
    const { pages, list } = setup()
    await list.goToPage(3)
    await nextTick()
    expect(pages).toEqual([3])

    list.perPage.value = 25
    await settle()
    expect(pages).toEqual([3, 1])

    await list.goToPage(5)
    list.search.value = 'x'
    await settle()
    await settle()
    expect(pages).toEqual([3, 1, 5, 1])
  })
})
