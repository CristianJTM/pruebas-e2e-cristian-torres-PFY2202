describe('Reserva', () => {
  beforeEach(() => {
    cy.clearLocalStorage()
    cy.visit('/destino/paris')
  })

  it('agrega un vuelo y un hotel, actualiza el badge y muestra el carrito', () => {
    cy.findByRole('heading', { name: 'Air France', level: 3 }).should(
      'be.visible',
    )

    cy.agregarALaReserva('Air France')

    cy.findByRole('link', { name: /Reserva, 1 ítem/ }).should('be.visible')
    cy.findByText(/1 ítem en tu reserva/).should('be.visible')
    cy.findByRole('heading', { name: 'Air France', level: 3 })
      .closest('article')
      .within(() => {
        cy.findByRole('button', { name: /En la reserva/ }).should('be.visible')
      })

    cy.agregarALaReserva('Hôtel Le Meurice')

    cy.findByRole('link', { name: /Reserva, 2 ítems/ }).should('be.visible')
    cy.findAllByRole('button', { name: /En la reserva/ }).should(
      'have.length',
      2,
    )
    cy.findByText(/2 ítems en tu reserva/).should('be.visible')

    cy.findByRole('link', { name: /Ver reserva/ }).click()

    cy.location('pathname').should('eq', '/carrito')
    cy.findByRole('heading', { name: 'Tu reserva' }).should('be.visible')
    cy.findByText('2 ítems seleccionados').should('be.visible')
    cy.findByText('Air France').should('be.visible')
    cy.findByText('Hôtel Le Meurice').should('be.visible')

    // Texto exacto: el precio unitario aparece con el sufijo "por pasajero/noche".
    cy.findByText('$920.000').should('be.visible')
    cy.findByText('$320.000').should('be.visible')
    cy.findByText('$1.240.000').should('be.visible')
  })
})
