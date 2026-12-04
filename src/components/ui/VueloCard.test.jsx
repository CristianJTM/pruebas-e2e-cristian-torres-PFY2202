import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { formatearPrecio } from '../../lib/formato.js'
import VueloCard from './VueloCard.jsx'

const vuelo = {
  id: 'v-paris-1',
  aerolinea: 'Air France',
  origen: 'Buenos Aires',
  destino: 'París',
  precio: 920000,
  fecha: '2026-12-15',
  disponible: true,
}

describe('VueloCard', () => {
  it('muestra los datos del vuelo', () => {
    render(<VueloCard vuelo={vuelo} onAgregar={vi.fn()} />)

    expect(screen.getByText('Air France')).toBeInTheDocument()
    expect(screen.getByText(/Buenos Aires/)).toBeInTheDocument()
    expect(screen.getByText(/París/)).toBeInTheDocument()
    expect(screen.getByText(formatearPrecio(920000))).toBeInTheDocument()
    expect(screen.getByText(/diciembre/i)).toBeInTheDocument()
  })

  it('muestra el estado disponible y permite agregar', async () => {
    const user = userEvent.setup()
    const onAgregar = vi.fn()
    render(<VueloCard vuelo={vuelo} onAgregar={onAgregar} />)

    expect(screen.getByText('Disponible')).toBeInTheDocument()
    const boton = screen.getByRole('button', { name: /agregar a la reserva/i })
    expect(boton).toBeEnabled()
    expect(boton).toHaveAttribute('aria-pressed', 'false')

    await user.click(boton)

    expect(onAgregar).toHaveBeenCalledTimes(1)
  })

  it('muestra agotado y deshabilita el botón', () => {
    render(
      <VueloCard
        vuelo={{ ...vuelo, disponible: false }}
        onAgregar={vi.fn()}
      />,
    )

    expect(screen.getByText('Agotado')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /no disponible/i }),
    ).toBeDisabled()
  })

  it('marca el botón cuando el vuelo ya está en la reserva', () => {
    render(<VueloCard vuelo={vuelo} enReserva onAgregar={vi.fn()} />)

    expect(
      screen.getByRole('button', { name: /en la reserva/i }),
    ).toHaveAttribute('aria-pressed', 'true')
  })

  it('deshabilita el botón si no hay onAgregar', () => {
    render(<VueloCard vuelo={vuelo} />)

    expect(
      screen.getByRole('button', { name: /agregar a la reserva/i }),
    ).toBeDisabled()
  })
})
