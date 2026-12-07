import { fechaFuturaISO } from '../support/fechas.js'

describe('Manejo de errores', () => {
  it('muestra el error de la mutación y conserva el carrito', () => {
    cy.clearLocalStorage()
    cy.prepararReservaConDosItems()

    cy.findByLabelText('Nombre completo').type('Cristian Torres')
    cy.findByLabelText('Email').type('error@test.com')
    cy.findByLabelText('Fecha de viaje').type(fechaFuturaISO())

    cy.findByRole('button', { name: /Confirmar reserva/ }).click()

    cy.findByRole('alert').within(() => {
      cy.findByText('No pudimos confirmar tu reserva').should('be.visible')
      cy.findByText(/No se pudo procesar la reserva/).should('be.visible')
    })

    cy.findByText('Air France').should('be.visible')
    cy.findByText('Hôtel Le Meurice').should('be.visible')
    cy.findByText('$1.240.000').should('be.visible')
    cy.contains('¡Reserva confirmada!').should('not.exist')
  })

  it('muestra el error GraphQL para un slug inexistente', () => {
    cy.clearLocalStorage()
    cy.visit('/destino/no-existe')

    cy.findByRole('alert').within(() => {
      cy.findByText('No pudimos cargar la información').should('be.visible')
      cy.findByText(/Destino no encontrado: no-existe/).should('be.visible')
    })

    cy.findByRole('button', { name: 'Reintentar' }).should('be.visible')
  })

  it('muestra ErrorMessage con Reintentar en /?fail=500', () => {
    cy.clearLocalStorage()
    cy.visit('/?fail=500')

    cy.findByRole('status').should('be.visible')
    cy.findByRole('alert').within(() => {
      cy.findByText('No pudimos cargar la información').should('be.visible')
      cy.findByText('Error del servidor').should('be.visible')
    })

    cy.findByRole('button', { name: 'Reintentar' }).click()

    cy.findByRole('status').should('be.visible')
    cy.findByRole('alert').within(() => {
      cy.findByText('Error del servidor').should('be.visible')
    })
  })
})
