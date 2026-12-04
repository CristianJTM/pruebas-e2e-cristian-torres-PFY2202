import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { formatearPrecio } from '../../lib/formato.js'
import HotelCard from './HotelCard.jsx'

const hotel = {
  id: 'h-paris-1',
  nombre: 'Hôtel Le Meurice',
  categoria: '5 estrellas',
  precioNoche: 320000,
  disponibleDesde: '2026-12-01',
  disponibleHasta: '2027-01-15',
  disponible: true,
}

describe('HotelCard', () => {
  it('muestra los datos del hotel y su disponibilidad', () => {
    render(<HotelCard hotel={hotel} onAgregar={vi.fn()} />)

    expect(screen.getByText('Hôtel Le Meurice')).toBeInTheDocument()
    expect(screen.getByText(/5 estrellas/)).toBeInTheDocument()
    expect(screen.getByText(formatearPrecio(320000))).toBeInTheDocument()
    expect(screen.getByText(/Disponibilidad:/)).toBeInTheDocument()
  })

  it('no muestra la disponibilidad si faltan las fechas', () => {
    render(
      <HotelCard
        hotel={{
          ...hotel,
          disponibleDesde: undefined,
          disponibleHasta: undefined,
        }}
        onAgregar={vi.fn()}
      />,
    )

    expect(screen.queryByText(/Disponibilidad:/)).not.toBeInTheDocument()
  })

  it('muestra agotado y deshabilita el botón', () => {
    render(
      <HotelCard
        hotel={{ ...hotel, disponible: false }}
        onAgregar={vi.fn()}
      />,
    )

    expect(screen.getByText('Agotado')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /no disponible/i }),
    ).toBeDisabled()
  })

  it('marca el botón cuando el hotel ya está en la reserva', () => {
    render(<HotelCard hotel={hotel} enReserva onAgregar={vi.fn()} />)

    expect(
      screen.getByRole('button', { name: /en la reserva/i }),
    ).toHaveAttribute('aria-pressed', 'true')
  })

  it('deshabilita el botón si no hay onAgregar', () => {
    render(<HotelCard hotel={hotel} />)

    expect(
      screen.getByRole('button', { name: /agregar a la reserva/i }),
    ).toBeDisabled()
  })

  it('invoca onAgregar al hacer clic', async () => {
    const user = userEvent.setup()
    const onAgregar = vi.fn()
    render(<HotelCard hotel={hotel} onAgregar={onAgregar} />)

    await user.click(
      screen.getByRole('button', { name: /agregar a la reserva/i }),
    )

    expect(onAgregar).toHaveBeenCalledTimes(1)
  })
})
