// Comandos reutilizables para los flujos de la agencia de viajes.

/**
 * Agrega a la reserva el vuelo/hotel cuyo heading coincide con `nombre`.
 * Acota la búsqueda del botón al <article> de esa tarjeta para no chocar
 * con los otros botones "+ Agregar a la reserva" de la misma página.
 */
Cypress.Commands.add('agregarALaReserva', (nombre) => {
  cy.findByRole('heading', { name: nombre, level: 3 })
    .closest('article')
    .within(() => {
      cy.findByRole('button', { name: /Agregar a la reserva/i }).click()
    })
})

/**
 * Prepara un carrito con un vuelo y un hotel del destino París y deja al
 * usuario en /carrito. No limpia localStorage: eso lo hace cada spec.
 */
Cypress.Commands.add('prepararReservaConDosItems', () => {
  cy.visit('/destino/paris')
  cy.findByRole('heading', { name: 'Air France', level: 3 }).should(
    'be.visible',
  )

  cy.agregarALaReserva('Air France')
  cy.agregarALaReserva('Hôtel Le Meurice')

  cy.findByRole('link', { name: /Ver reserva/ }).click()
  cy.findByRole('heading', { name: 'Tu reserva' }).should('be.visible')
})
