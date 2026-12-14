import { describe, it, expect, vi } from 'vitest'
import { screen } from '@testing-library/react'
import { renderWithProviders } from '../../test/utils.jsx'
import ReservaExitosa from './ReservaExitosa.jsx'

const reservaBase = {
  codigo: 'RSV-ABC123',
  total: 1240000,
  cliente: 'Cristian Torres',
  email: 'cristian@example.com',
  fechaViaje: '2999-01-01',
  creadaEn: '2026-12-07T10:00:00.000Z',
}

describe('ReservaExitosa', () => {
  it('muestra "Confirmada" cuando el estado es CONFIRMADA', () => {
    renderWithProviders(
      <ReservaExitosa
        reserva={{ ...reservaBase, estado: 'CONFIRMADA' }}
        onNuevaReserva={vi.fn()}
      />,
    )

    expect(screen.getByText('RSV-ABC123')).toBeInTheDocument()
    expect(screen.getByText('Confirmada')).toBeInTheDocument()
    expect(screen.getByText('Cristian Torres')).toBeInTheDocument()
  })

  it('muestra el estado crudo cuando no es CONFIRMADA', () => {
    renderWithProviders(
      <ReservaExitosa
        reserva={{ ...reservaBase, estado: 'PENDIENTE' }}
        onNuevaReserva={vi.fn()}
      />,
    )

    expect(screen.getByText('PENDIENTE')).toBeInTheDocument()
    expect(screen.queryByText('Confirmada')).not.toBeInTheDocument()
  })
})
