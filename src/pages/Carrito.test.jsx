import { describe, it, expect } from 'vitest'
import { fireEvent, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { graphql, HttpResponse } from 'msw'
import { server } from '../test/server.js'
import { renderWithProviders } from '../test/utils.jsx'
import { formatearPrecio } from '../lib/formato.js'
import Carrito from './Carrito.jsx'

const STORAGE_KEY = 'viajes:reserva:v1'

const vuelo = {
  id: 'v-paris-1',
  tipo: 'vuelo',
  destinoSlug: 'paris',
  destinoNombre: 'París',
  titulo: 'Air France',
  subtitulo: 'Buenos Aires → París',
  precio: 920000,
  unidad: 'pasajero',
  cantidad: 1,
}

const hotel = {
  id: 'h-paris-1',
  tipo: 'hotel',
  destinoSlug: 'paris',
  destinoNombre: 'París',
  titulo: 'Hôtel Le Meurice',
  subtitulo: '5 estrellas',
  precio: 320000,
  unidad: 'noche',
  cantidad: 1,
}

function seedReserva(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ items }))
}

function renderCarrito() {
  return renderWithProviders(<Carrito />, { route: '/carrito' })
}

async function llenarCheckout(user, email) {
  await user.type(screen.getByLabelText('Nombre completo'), 'Cristian Torres')
  await user.type(screen.getByLabelText('Email'), email)
  // Los <input type="date"> no se simulan bien con user-event en jsdom:
  // cambio puntual con fireEvent (excepción justificada).
  fireEvent.change(screen.getByLabelText('Fecha de viaje'), {
    target: { value: '2999-01-01' },
  })
}

describe('Carrito', () => {
  it('muestra el estado vacío cuando no hay ítems', () => {
    renderCarrito()

    expect(
      screen.getByRole('heading', { name: /tu reserva está vacía/i }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: /ver destinos/i }),
    ).toBeInTheDocument()
  })

  it('lista los ítems de la reserva y muestra el total', () => {
    seedReserva([vuelo, hotel])

    renderCarrito()

    expect(
      screen.getByRole('heading', { name: 'Tu reserva' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Air France')).toBeInTheDocument()
    expect(screen.getByText('Hôtel Le Meurice')).toBeInTheDocument()
    expect(
      screen.getAllByText(formatearPrecio(1240000)).length,
    ).toBeGreaterThan(0)
  })

  it('cambia la cantidad y recalcula el total', async () => {
    const user = userEvent.setup()
    seedReserva([vuelo])

    renderCarrito()

    await user.click(screen.getByRole('button', { name: 'Aumentar pasajeros' }))

    expect(
      screen.getAllByText(formatearPrecio(1840000)).length,
    ).toBeGreaterThan(0)
  })

  it('vacía la reserva por completo', async () => {
    const user = userEvent.setup()
    seedReserva([vuelo])

    renderCarrito()

    await user.click(screen.getByRole('button', { name: /vaciar reserva/i }))

    expect(
      screen.getByRole('heading', { name: /tu reserva está vacía/i }),
    ).toBeInTheDocument()
  })

  it('muestra errores inline al enviar el formulario vacío', async () => {
    const user = userEvent.setup()
    seedReserva([vuelo])

    renderCarrito()

    await user.click(screen.getByRole('button', { name: /confirmar reserva/i }))

    expect(screen.getByText(/ingresa tu nombre completo/i)).toBeInTheDocument()
    expect(screen.getByText(/ingresa un email válido/i)).toBeInTheDocument()
    expect(
      screen.getByText(/selecciona la fecha de viaje/i),
    ).toBeInTheDocument()
  })

  it('confirma la reserva con éxito y vacía el carrito', async () => {
    const user = userEvent.setup()
    seedReserva([vuelo])

    renderCarrito()
    await llenarCheckout(user, 'cristian@correo.cl')

    await user.click(screen.getByRole('button', { name: /confirmar reserva/i }))

    expect(await screen.findByText('¡Reserva confirmada!')).toBeInTheDocument()
    expect(screen.getByText(/RSV-/)).toBeInTheDocument()

    await waitFor(() => {
      const guardado = JSON.parse(localStorage.getItem(STORAGE_KEY))
      expect(guardado.items).toHaveLength(0)
    })
  })

  it('muestra el error de la mutación y conserva los ítems', async () => {
    const user = userEvent.setup()
    seedReserva([vuelo])

    renderCarrito()
    await llenarCheckout(user, 'error@test.com')

    await user.click(screen.getByRole('button', { name: /confirmar reserva/i }))

    expect(
      await screen.findByText('No pudimos confirmar tu reserva'),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/no se pudo procesar la reserva/i),
    ).toBeInTheDocument()
    expect(screen.getByText('Air France')).toBeInTheDocument()
    expect(screen.queryByText('¡Reserva confirmada!')).not.toBeInTheDocument()
  })

  it('vuelve a la home con el carrito vacío al pulsar Nueva reserva', async () => {
    const user = userEvent.setup()
    seedReserva([vuelo])

    renderCarrito()
    await llenarCheckout(user, 'cristian@correo.cl')

    await user.click(screen.getByRole('button', { name: /confirmar reserva/i }))

    expect(await screen.findByText('¡Reserva confirmada!')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Nueva reserva' }))

    expect(
      screen.getByRole('heading', { name: /tu reserva está vacía/i }),
    ).toBeInTheDocument()
  })

  it('permite reintentar la mutación fallida desde ErrorMessage', async () => {
    const user = userEvent.setup()
    seedReserva([vuelo])

    renderCarrito()
    await llenarCheckout(user, 'cristian@correo.cl')

    let intentos = 0
    server.use(
      graphql.mutation('CrearReserva', () => {
        intentos += 1

        if (intentos === 1) {
          return HttpResponse.json({
            errors: [{ message: 'Fallo temporal' }],
          })
        }

        return HttpResponse.json({
          data: {
            crearReserva: {
              codigo: 'RSV-RETRY1',
              estado: 'CONFIRMADA',
              total: 920000,
              cliente: 'Cristian Torres',
              email: 'cristian@correo.cl',
              fechaViaje: '2999-01-01',
              creadaEn: '2026-12-07T10:00:00.000Z',
              items: [],
            },
          },
        })
      }),
    )

    await user.click(screen.getByRole('button', { name: /confirmar reserva/i }))

    expect(
      await screen.findByText('No pudimos confirmar tu reserva'),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(await screen.findByText('¡Reserva confirmada!')).toBeInTheDocument()
    expect(screen.getByText('RSV-RETRY1')).toBeInTheDocument()
  })
})
