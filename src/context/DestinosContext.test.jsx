import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { DestinosProvider, useDestinosContext } from './DestinosContext.jsx'

function Consumidor() {
  const { destinos } = useDestinosContext()
  return <p>{destinos.length} destinos</p>
}

describe('DestinosContext', () => {
  it('lanza un error si se usa fuera del provider', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})

    expect(() => render(<Consumidor />)).toThrow(/dentro de <DestinosProvider>/)

    spy.mockRestore()
  })

  it('entrega los destinos dentro del provider', async () => {
    render(
      <DestinosProvider>
        <Consumidor />
      </DestinosProvider>,
    )

    expect(await screen.findByText('4 destinos')).toBeInTheDocument()
  })
})
