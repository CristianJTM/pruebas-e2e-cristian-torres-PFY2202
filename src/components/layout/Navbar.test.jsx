import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { renderWithProviders } from '../../test/utils.jsx'
import Navbar from './Navbar.jsx'

const STORAGE_KEY = 'viajes:reserva:v1'

const items = [
  {
    id: 'v-paris-1',
    tipo: 'vuelo',
    titulo: 'Air France',
    precio: 920000,
    cantidad: 1,
  },
  {
    id: 'h-paris-1',
    tipo: 'hotel',
    titulo: 'Hôtel Le Meurice',
    precio: 320000,
    cantidad: 1,
  },
]

describe('Navbar', () => {
  it('muestra la marca, los destinos y la reserva vacía', async () => {
    renderWithProviders(<Navbar />, { withDestinos: true })

    expect(screen.getByRole('link', { name: /Viajes/i })).toBeInTheDocument()
    expect(await screen.findByText('4 destinos')).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Reserva, 0 ítems' }),
    ).toHaveAttribute('href', '/carrito')
    expect(screen.getByRole('link', { name: 'Inicio' })).toHaveAttribute(
      'href',
      '/',
    )
  })

  it('refleja un ítem en el badge de la reserva', async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ items: [items[0]] }))

    renderWithProviders(<Navbar />, { withDestinos: true })

    expect(
      await screen.findByRole('link', { name: 'Reserva, 1 ítem' }),
    ).toBeInTheDocument()
  })

  it('usa plural cuando hay dos ítems', async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ items }))

    renderWithProviders(<Navbar />, { withDestinos: true })

    expect(
      await screen.findByRole('link', { name: 'Reserva, 2 ítems' }),
    ).toBeInTheDocument()
  })
})
