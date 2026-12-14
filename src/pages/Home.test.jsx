import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { server } from '../test/server.js'
import { renderWithProviders } from '../test/utils.jsx'
import Home from './Home.jsx'

describe('Home', () => {
  it('muestra el loading y luego la lista de destinos', async () => {
    renderWithProviders(<Home />, { withDestinos: true })

    expect(screen.getByRole('status')).toBeInTheDocument()

    await screen.findByRole('heading', { name: 'París', level: 2 })

    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(4)
    expect(screen.getByText('4 destinos disponibles')).toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('muestra un error cuando la API falla y permite reintentar', async () => {
    server.use(
      http.get('/api/destinos', () =>
        HttpResponse.json({ error: 'Error del servidor' }, { status: 500 }),
      ),
    )

    const user = userEvent.setup()
    renderWithProviders(<Home />, { withDestinos: true })

    const alerta = await screen.findByRole('alert')
    expect(alerta).toHaveTextContent('Error del servidor')

    await user.click(screen.getByRole('button', { name: /reintentar/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Error del servidor',
    )
  })

  it('muestra un mensaje comprensible cuando falla la red', async () => {
    server.use(http.get('/api/destinos', () => HttpResponse.error()))

    renderWithProviders(<Home />, { withDestinos: true })

    const alerta = await screen.findByRole('alert')
    expect(alerta).toHaveTextContent(/No pudimos conectar/i)
    expect(
      screen.getByRole('button', { name: /reintentar/i }),
    ).toBeInTheDocument()
  })

  it('muestra un mensaje cuando no hay destinos', async () => {
    server.use(http.get('/api/destinos', () => HttpResponse.json([])))

    renderWithProviders(<Home />, { withDestinos: true })

    expect(
      await screen.findByText('No hay destinos disponibles por el momento.'),
    ).toBeInTheDocument()
  })
})
