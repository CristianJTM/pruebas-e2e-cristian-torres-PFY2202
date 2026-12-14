import { describe, it, expect } from 'vitest'
import { http, HttpResponse } from 'msw'
import { server } from '../test/server.js'
import { ApiError, pedirJson } from './api.js'

describe('pedirJson', () => {
  it('devuelve el JSON cuando la respuesta es 2xx', async () => {
    server.use(
      http.get('/api/destinos', () => HttpResponse.json([{ slug: 'paris' }])),
    )

    await expect(pedirJson('/destinos')).resolves.toEqual([{ slug: 'paris' }])
  })

  it('lanza ApiError con el mensaje del servidor si la respuesta falla', async () => {
    server.use(
      http.get('/api/destinos', () =>
        HttpResponse.json({ error: 'Error del servidor' }, { status: 500 }),
      ),
    )

    await expect(pedirJson('/destinos')).rejects.toMatchObject({
      name: 'ApiError',
      message: 'Error del servidor',
      status: 500,
    })
  })

  it('lanza ApiError cuando el error no viene en JSON', async () => {
    server.use(
      http.get('/api/destinos', () =>
        HttpResponse.text('boom', { status: 502 }),
      ),
    )

    await expect(pedirJson('/destinos')).rejects.toMatchObject({
      name: 'ApiError',
      message: expect.stringMatching(/502/),
      status: 502,
    })
  })

  it('traduce un fallo de red a un mensaje comprensible', async () => {
    server.use(http.get('/api/destinos', () => HttpResponse.error()))

    await expect(pedirJson('/destinos')).rejects.toBeInstanceOf(ApiError)
    await expect(pedirJson('/destinos')).rejects.toMatchObject({
      message: expect.stringMatching(/No pudimos conectar/i),
    })
  })
})
