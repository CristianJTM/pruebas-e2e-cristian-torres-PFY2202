import { describe, it, expect, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CANTIDAD_MAX, CANTIDAD_MIN } from '../lib/limites.js'
import { reducer, ReservaProvider, useReserva } from './ReservaContext.jsx'

const STORAGE_KEY = 'viajes:reserva:v1'

const itemVuelo = {
  id: 'v-paris-1',
  tipo: 'vuelo',
  titulo: 'Air France',
  precio: 1000,
}

const itemHotel = {
  id: 'h-paris-1',
  tipo: 'hotel',
  titulo: 'Hotel Le Meurice',
  precio: 500,
}

function Probe() {
  const { items, total, agregar } = useReserva()
  return (
    <div>
      <span data-testid="items">{items.length}</span>
      <span data-testid="total">{total}</span>
      <button type="button" onClick={() => agregar(itemVuelo)}>
        Agregar
      </button>
    </div>
  )
}

function renderProbe() {
  return render(
    <ReservaProvider>
      <Probe />
    </ReservaProvider>,
  )
}

describe('ReservaContext', () => {
  describe('reducer (aislado, sin Provider)', () => {
    it('AGREGAR añade un ítem con cantidad mínima', () => {
      const estado = reducer(
        { items: [] },
        { type: 'AGREGAR', item: itemVuelo },
      )

      expect(estado.items).toHaveLength(1)
      expect(estado.items[0]).toMatchObject({
        id: 'v-paris-1',
        cantidad: CANTIDAD_MIN,
      })
    })

    it('AGREGAR no duplica un id ya existente', () => {
      const inicial = { items: [{ ...itemVuelo, cantidad: 2 }] }

      const estado = reducer(inicial, { type: 'AGREGAR', item: itemVuelo })

      expect(estado).toBe(inicial)
      expect(estado.items).toHaveLength(1)
    })

    it('QUITAR elimina el ítem por id', () => {
      const inicial = {
        items: [
          { ...itemVuelo, cantidad: 1 },
          { ...itemHotel, cantidad: 1 },
        ],
      }

      const estado = reducer(inicial, { type: 'QUITAR', id: 'v-paris-1' })

      expect(estado.items).toHaveLength(1)
      expect(estado.items[0].id).toBe('h-paris-1')
    })

    it('CAMBIAR_CANTIDAD ajusta la cantidad del ítem', () => {
      const inicial = { items: [{ ...itemVuelo, cantidad: 1 }] }

      const estado = reducer(inicial, {
        type: 'CAMBIAR_CANTIDAD',
        id: 'v-paris-1',
        cantidad: 5,
      })

      expect(estado.items[0].cantidad).toBe(5)
    })

    it('CAMBIAR_CANTIDAD clampa por debajo del mínimo', () => {
      const inicial = { items: [{ ...itemVuelo, cantidad: 5 }] }

      const estado = reducer(inicial, {
        type: 'CAMBIAR_CANTIDAD',
        id: 'v-paris-1',
        cantidad: 0,
      })

      expect(estado.items[0].cantidad).toBe(CANTIDAD_MIN)
    })

    it('CAMBIAR_CANTIDAD clampa por encima del máximo', () => {
      const inicial = { items: [{ ...itemVuelo, cantidad: 5 }] }

      const estado = reducer(inicial, {
        type: 'CAMBIAR_CANTIDAD',
        id: 'v-paris-1',
        cantidad: 999,
      })

      expect(estado.items[0].cantidad).toBe(CANTIDAD_MAX)
    })

    it('VACIAR deja la reserva sin ítems', () => {
      const inicial = { items: [{ ...itemVuelo, cantidad: 1 }] }

      expect(reducer(inicial, { type: 'VACIAR' })).toEqual({ items: [] })
    })

    it('una acción desconocida devuelve el mismo estado', () => {
      const inicial = { items: [] }

      expect(reducer(inicial, { type: 'NO_EXISTE' })).toBe(inicial)
    })
  })

  describe('integración con localStorage', () => {
    it('carga los ítems persistidos y calcula el total', () => {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ items: [{ ...itemVuelo, cantidad: 2 }] }),
      )

      renderProbe()

      expect(screen.getByTestId('items').textContent).toBe('1')
      expect(screen.getByTestId('total').textContent).toBe('2000')
    })

    it('arranca vacío si el JSON guardado está corrupto', () => {
      localStorage.setItem(STORAGE_KEY, '{esto-no-es-json}')

      renderProbe()

      expect(screen.getByTestId('items').textContent).toBe('0')
      expect(screen.getByTestId('total').textContent).toBe('0')
    })

    it('persiste los cambios en localStorage', async () => {
      const user = userEvent.setup()
      renderProbe()

      await user.click(screen.getByRole('button', { name: /agregar/i }))

      expect(screen.getByTestId('items').textContent).toBe('1')
      await waitFor(() => {
        const guardado = JSON.parse(localStorage.getItem(STORAGE_KEY))
        expect(guardado.items).toHaveLength(1)
      })
    })

    it('useReserva lanza un error fuera del Provider', () => {
      const spy = vi.spyOn(console, 'error').mockImplementation(() => {})

      expect(() => render(<Probe />)).toThrow(/dentro de <ReservaProvider>/)

      spy.mockRestore()
    })
  })
})
