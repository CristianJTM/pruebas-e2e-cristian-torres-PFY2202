import { describe, it, expect } from 'vitest'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router'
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
})
