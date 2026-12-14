import { describe, it, expect, vi } from 'vitest'
import { act, renderHook, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { server } from '../test/server.js'
import { useDestinos } from './useDestinos.js'

describe('useDestinos', () => {
  it('carga la lista de destinos y apaga el loading', async () => {
    const { result } = renderHook(() => useDestinos())

    expect(result.current.loading).toBe(true)

    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(result.current.error).toBeNull()
    expect(result.current.destinos).toHaveLength(4)
    expect(result.current.destinos[0]).toHaveProperty('slug')
  })

  it('expone un error cuando el servidor responde 500', async () => {
    server.use(
      http.get('/api/destinos', () =>
        HttpResponse.json({ error: 'Error del servidor' }, { status: 500 }),
      ),
    )

    const { result } = renderHook(() => useDestinos())

    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(result.current.error).toBeInstanceOf(Error)
    expect(result.current.error.message).toBe('Error del servidor')
    expect(result.current.destinos).toEqual([])
  })

  it('expone un error si la respuesta no es un arreglo', async () => {
    server.use(
      http.get('/api/destinos', () => HttpResponse.json({ destinos: [] })),
    )

    const { result } = renderHook(() => useDestinos())

    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(result.current.error).toBeInstanceOf(Error)
    expect(result.current.error.message).toMatch(/formato esperado/i)
  })

  it('aborta la petición al desmontar (no actualiza estado)', () => {
    const abortSpy = vi.spyOn(AbortController.prototype, 'abort')

    const { unmount } = renderHook(() => useDestinos())
    unmount()

    expect(abortSpy).toHaveBeenCalled()
    abortSpy.mockRestore()
  })

  it('retry vuelve a lanzar la carga', async () => {
    const { result } = renderHook(() => useDestinos())
    await waitFor(() => expect(result.current.loading).toBe(false))

    act(() => result.current.retry())

    expect(result.current.loading).toBe(true)
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.destinos).toHaveLength(4)
  })
})
