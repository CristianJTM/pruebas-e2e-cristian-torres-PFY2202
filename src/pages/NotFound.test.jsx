import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { renderWithProviders } from '../test/utils.jsx'
import NotFound from './NotFound.jsx'

describe('NotFound', () => {
  it('muestra el 404 y ofrece volver al inicio', () => {
    renderWithProviders(<NotFound />, { route: '/ruta-inexistente' })

    expect(screen.getByText('404')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Página no encontrada' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/La ruta que buscas no existe o fue movida/i),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: /Volver al inicio/i }),
    ).toHaveAttribute('href', '/')
  })
})
