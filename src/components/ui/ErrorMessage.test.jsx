import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ErrorMessage from './ErrorMessage.jsx'

describe('ErrorMessage', () => {
  it('muestra los textos por defecto', () => {
    render(<ErrorMessage />)

    expect(
      screen.getByText('No pudimos cargar la información'),
    ).toBeInTheDocument()
    expect(screen.getByText('Ocurrió un error inesperado.')).toBeInTheDocument()
  })

  it('muestra un título y mensaje personalizados', () => {
    render(<ErrorMessage title="Falló la reserva" message="Intenta de nuevo" />)

    expect(screen.getByText('Falló la reserva')).toBeInTheDocument()
    expect(screen.getByText('Intenta de nuevo')).toBeInTheDocument()
  })

  it('invoca onRetry al pulsar Reintentar', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()
    render(<ErrorMessage onRetry={onRetry} />)

    await user.click(screen.getByRole('button', { name: /reintentar/i }))

    expect(onRetry).toHaveBeenCalledTimes(1)
  })

  it('no muestra el botón si no hay onRetry', () => {
    render(<ErrorMessage />)

    expect(
      screen.queryByRole('button', { name: /reintentar/i }),
    ).not.toBeInTheDocument()
  })
})
