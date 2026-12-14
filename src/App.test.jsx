import { describe, it, expect, afterEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import App from './App.jsx'

function renderEn(ruta) {
  window.history.pushState({}, '', ruta)
  return render(<App />)
}

afterEach(() => {
  window.history.pushState({}, '', '/')
})

describe('App', () => {
  it('renderiza Home en la ruta raíz', async () => {
    renderEn('/')

    expect(
      await screen.findByText('4 destinos disponibles'),
    ).toBeInTheDocument()
  })

  it('muestra el carrito vacío en /carrito', () => {
    renderEn('/carrito')

    expect(
      screen.getByRole('heading', { name: /Tu reserva está vacía/i }),
    ).toBeInTheDocument()
  })

  it('muestra la página 404 en una ruta desconocida', () => {
    renderEn('/ruta-inexistente')

    expect(screen.getByText('404')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Página no encontrada' }),
    ).toBeInTheDocument()
  })
})
