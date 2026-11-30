import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CANTIDAD_MAX, CANTIDAD_MIN } from '../../lib/limites.js'
import CantidadControl from './CantidadControl.jsx'

describe('CantidadControl', () => {
  it('incrementa la cantidad al pulsar +', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<CantidadControl cantidad={5} onChange={onChange} />)

    await user.click(screen.getByRole('button', { name: /aumentar/i }))

    expect(onChange).toHaveBeenCalledWith(6)
  })

  it('decrementa la cantidad al pulsar −', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<CantidadControl cantidad={5} onChange={onChange} />)

    await user.click(screen.getByRole('button', { name: /disminuir/i }))

    expect(onChange).toHaveBeenCalledWith(4)
  })

  it('deshabilita el botón − en el mínimo', () => {
    render(<CantidadControl cantidad={CANTIDAD_MIN} onChange={vi.fn()} />)

    expect(screen.getByRole('button', { name: /disminuir/i })).toBeDisabled()
    expect(screen.getByRole('button', { name: /aumentar/i })).toBeEnabled()
  })

  it('deshabilita el botón + en el máximo', () => {
    render(<CantidadControl cantidad={CANTIDAD_MAX} onChange={vi.fn()} />)

    expect(screen.getByRole('button', { name: /aumentar/i })).toBeDisabled()
    expect(screen.getByRole('button', { name: /disminuir/i })).toBeEnabled()
  })

  it('respeta una etiqueta personalizada', () => {
    render(
      <CantidadControl
        cantidad={2}
        onChange={vi.fn()}
        etiqueta="noches"
      />,
    )

    expect(
      screen.getByRole('button', { name: 'Aumentar noches' }),
    ).toBeInTheDocument()
    expect(screen.getByText('noches')).toBeInTheDocument()
  })
})
