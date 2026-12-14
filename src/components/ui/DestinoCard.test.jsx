import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { renderWithProviders } from '../../test/utils.jsx'
import DestinoCard from './DestinoCard.jsx'

const destino = {
  slug: 'paris',
  nombre: 'París',
  pais: 'Francia',
  emoji: '🗼',
  descripcion: 'La ciudad de la luz.',
  actividades: ['Torre Eiffel', 'Louvre', 'Sena', 'Montmartre'],
}

describe('DestinoCard', () => {
  it('muestra los datos del destino', () => {
    renderWithProviders(<DestinoCard destino={destino} />)

    expect(screen.getByRole('heading', { name: 'París' })).toBeInTheDocument()
    expect(screen.getByText('Francia')).toBeInTheDocument()
    expect(screen.getByText('La ciudad de la luz.')).toBeInTheDocument()
  })

  it('enlaza a la ruta de detalle del destino', () => {
    renderWithProviders(<DestinoCard destino={destino} />)

    expect(screen.getByRole('link')).toHaveAttribute('href', '/destino/paris')
  })

  it('muestra como máximo 3 actividades', () => {
    renderWithProviders(<DestinoCard destino={destino} />)

    expect(screen.getByText('Torre Eiffel')).toBeInTheDocument()
    expect(screen.getByText('Louvre')).toBeInTheDocument()
    expect(screen.getByText('Sena')).toBeInTheDocument()
    expect(screen.queryByText('Montmartre')).not.toBeInTheDocument()
  })

  it('no rompe si faltan las actividades', () => {
    renderWithProviders(
      <DestinoCard destino={{ ...destino, actividades: undefined }} />,
    )

    expect(screen.getByRole('heading', { name: 'París' })).toBeInTheDocument()
  })
})
