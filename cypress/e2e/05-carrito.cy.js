describe('Carrito: cantidades, quitar y persistencia', () => {
  beforeEach(() => {
    cy.clearLocalStorage()
    cy.prepararReservaConDosItems()
  })

  it('cambia la cantidad de pasajeros y recalcula el total', () => {
    cy.findByRole('heading', { name: 'Tu reserva' }).should('be.visible')

    cy.contains('li', 'Air France').within(() => {
      cy.findByRole('button', { name: 'Aumentar pasajeros' }).click()
    })

    cy.findByText('$1.840.000').should('be.visible')
    cy.findByText('$2.160.000').should('be.visible')
  })

  it('quita un ítem y actualiza el badge y el total', () => {
    cy.contains('li', 'Hôtel Le Meurice').within(() => {
      cy.findByRole('button', { name: 'Quitar' }).click()
    })

    cy.findByText('Hôtel Le Meurice').should('not.exist')
    cy.findAllByText('$920.000').should('have.length', 2)
    cy.findByRole('link', { name: /Reserva, 1 ítem/ }).should('be.visible')
    cy.findByText('1 ítem seleccionado').should('be.visible')
  })

  it('conserva la reserva tras recargar la página', () => {
    cy.reload()

    cy.findByRole('heading', { name: 'Tu reserva' }).should('be.visible')
    cy.findByText('Air France').should('be.visible')
    cy.findByText('Hôtel Le Meurice').should('be.visible')
    cy.findByText('$1.240.000').should('be.visible')
    cy.findByRole('link', { name: /Reserva, 2 ítems/ }).should('be.visible')
  })
})
