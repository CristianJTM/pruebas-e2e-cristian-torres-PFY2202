import { fechaFuturaISO } from '../support/fechas.js'

describe('Checkout', () => {
  beforeEach(() => {
    cy.clearLocalStorage()
    cy.prepararReservaConDosItems()
  })

  it('confirma la reserva, muestra el código RSV y vacía el carrito', () => {
    cy.findByRole('button', { name: /Confirmar reserva/ }).should('be.visible')

    cy.findByLabelText('Nombre completo').type('Cristian Torres')
    cy.findByLabelText('Email').type('cristian@example.com')
    cy.findByLabelText('Fecha de viaje').type(fechaFuturaISO())

    cy.findByRole('button', { name: /Confirmar reserva/ }).click()

    cy.findByRole('heading', { name: /¡Reserva confirmada!/ }).should(
      'be.visible',
    )
    cy.findByText(/^RSV-[A-Z0-9]+$/).should('be.visible')
    cy.findByText('Cristian Torres').should('be.visible')
    cy.findByText('cristian@example.com').should('be.visible')
    cy.findByText('Confirmada').should('be.visible')
    cy.findByText('$1.240.000').should('be.visible')

    cy.findByRole('link', { name: /Reserva, 0 ítems/ }).should('be.visible')

    cy.findByRole('button', { name: 'Nueva reserva' }).click()
    cy.location('pathname').should('eq', '/')

    cy.findByRole('link', { name: /Reserva, 0 ítems/ }).click()
    cy.location('pathname').should('eq', '/carrito')
    cy.findByRole('heading', { name: 'Tu reserva está vacía' }).should(
      'be.visible',
    )
  })
})
