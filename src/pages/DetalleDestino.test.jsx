import { describe, it, expect } from 'vitest'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router'
import { graphql, HttpResponse } from 'msw'
import { server } from '../test/server.js'
import { renderWithProviders } from '../test/utils.jsx'
import DetalleDestino from './DetalleDestino.jsx'

function renderDetalle(slug) {
  return renderWithProviders(
    <Routes>
      <Route path="destino/:slug" element={<DetalleDestino />} />
    </Routes>,
    { route: `/destino/${slug}`, withDestinos: true },
  )
}

describe('DetalleDestino', () => {
  it('muestra el loading y luego vuelos y hoteles', async () => {
    renderDetalle('paris')

    expect(screen.getByRole('status')).toBeInTheDocument()

    await screen.findByText('Air France')

    expect(screen.getByRole('heading', { name: /vuelos/i })).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: /hoteles/i }),
    ).toBeInTheDocument()
    expect(screen.getByText('LATAM')).toBeInTheDocument()
    expect(screen.getByText('Hôtel Le Meurice')).toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('muestra el error de GraphQL para un slug inexistente', async () => {
    renderDetalle('no-existe')

    const alerta = await screen.findByRole('alert')
    expect(alerta).toHaveTextContent(/Destino no encontrado/i)
  })

  it('agrega y quita un vuelo de la reserva', async () => {
    const user = userEvent.setup()
    renderDetalle('paris')

    const titulo = await screen.findByText('Air France')
    const tarjeta = titulo.closest('article')

    const agregar = within(tarjeta).getByRole('button', {
      name: /agregar a la reserva/i,
    })
    expect(agregar).toHaveAttribute('aria-pressed', 'false')

    await user.click(agregar)

    expect(
      within(tarjeta).getByRole('button', { name: /en la reserva/i }),
    ).toHaveAttribute('aria-pressed', 'true')
    expect(
      screen.getByRole('link', { name: /ver reserva/i }),
    ).toBeInTheDocument()

    await user.click(
      within(tarjeta).getByRole('button', { name: /en la reserva/i }),
    )

    expect(
      within(tarjeta).getByRole('button', { name: /agregar a la reserva/i }),
    ).toHaveAttribute('aria-pressed', 'false')
    expect(
      screen.queryByRole('link', { name: /ver reserva/i }),
    ).not.toBeInTheDocument()
  })

  it('agrega y quita un hotel de la reserva', async () => {
    const user = userEvent.setup()
    renderDetalle('paris')

    const titulo = await screen.findByText('Hôtel Le Meurice')
    const tarjeta = titulo.closest('article')

    await user.click(
      within(tarjeta).getByRole('button', { name: /agregar a la reserva/i }),
    )

    expect(
      within(tarjeta).getByRole('button', { name: /en la reserva/i }),
    ).toHaveAttribute('aria-pressed', 'true')
    expect(
      screen.getByRole('link', { name: /ver reserva/i }),
    ).toBeInTheDocument()

    await user.click(
      within(tarjeta).getByRole('button', { name: /en la reserva/i }),
    )

    expect(
      within(tarjeta).getByRole('button', { name: /agregar a la reserva/i }),
    ).toHaveAttribute('aria-pressed', 'false')
  })

  it('actualiza el banner con singular y plural al agregar ítems', async () => {
    const user = userEvent.setup()
    renderDetalle('paris')

    const vuelo = await screen.findByText('Air France')
    const hotel = screen.getByText('Hôtel Le Meurice')

    await user.click(
      within(vuelo.closest('article')).getByRole('button', {
        name: /agregar a la reserva/i,
      }),
    )
    expect(screen.getByText(/1 ítem en tu reserva/i)).toBeInTheDocument()

    await user.click(
      within(hotel.closest('article')).getByRole('button', {
        name: /agregar a la reserva/i,
      }),
    )
    expect(screen.getByText(/2 ítems en tu reserva/i)).toBeInTheDocument()
  })

  it('deshabilita los ítems agotados', async () => {
    renderDetalle('paris')

    const iberia = await screen.findByText('Iberia')
    const tarjetaVuelo = iberia.closest('article')
    expect(
      within(tarjetaVuelo).getByRole('button', { name: /no disponible/i }),
    ).toBeDisabled()

    const petit = screen.getByText('Le Petit Château')
    const tarjetaHotel = petit.closest('article')
    expect(
      within(tarjetaHotel).getByRole('button', { name: /no disponible/i }),
    ).toBeDisabled()
  })

  it('muestra mensajes cuando no hay vuelos ni hoteles', async () => {
    server.use(
      graphql.query('DetalleDestino', () =>
        HttpResponse.json({ data: { vuelos: [], hoteles: [] } }),
      ),
    )

    renderDetalle('paris')

    expect(
      await screen.findByText('No hay vuelos disponibles para este destino.'),
    ).toBeInTheDocument()
    expect(
      screen.getByText('No hay hoteles disponibles para este destino.'),
    ).toBeInTheDocument()
  })

  it('reintenta la consulta tras un error de GraphQL', async () => {
    const user = userEvent.setup()
    server.use(
      graphql.query('DetalleDestino', () =>
        HttpResponse.json({ errors: [{ message: 'Fallo temporal' }] }),
      ),
    )

    renderDetalle('paris')

    const alerta = await screen.findByRole('alert')
    expect(alerta).toHaveTextContent(/Fallo temporal/i)

    server.resetHandlers()
    await user.click(screen.getByRole('button', { name: /reintentar/i }))

    expect(await screen.findByText('Air France')).toBeInTheDocument()
  })

  it('muestra el país y la descripción del destino', async () => {
    renderDetalle('paris')

    await screen.findByText(/Francia/)

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/París/)
    expect(screen.getByText(/Francia · /)).toBeInTheDocument()
  })
})
