import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Link, MemoryRouter, Route, Routes } from 'react-router'
import AppLayout from './AppLayout.jsx'

function Inicio() {
  return <Link to="/otra">Ir a otra ruta</Link>
}

describe('AppLayout', () => {
  it('renderiza navbar, contenido y footer, y hace scroll al navegar', async () => {
    const scrollSpy = vi.spyOn(window, 'scrollTo')
    const user = userEvent.setup()

    render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route element={<AppLayout />}>
            <Route index element={<Inicio />} />
            <Route path="otra" element={<p>Otra ruta</p>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    )

    expect(await screen.findByText('4 destinos')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Viajes/i })).toBeInTheDocument()
    expect(screen.getByText(/Agencia de Viajes/i)).toBeInTheDocument()
    expect(scrollSpy).toHaveBeenCalled()

    await user.click(screen.getByRole('link', { name: 'Ir a otra ruta' }))

    expect(await screen.findByText('Otra ruta')).toBeInTheDocument()
    expect(scrollSpy.mock.calls.length).toBeGreaterThanOrEqual(2)

    scrollSpy.mockRestore()
  })
})
