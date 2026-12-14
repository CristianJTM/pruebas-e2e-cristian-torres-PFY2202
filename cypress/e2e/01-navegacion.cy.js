describe('Navegación y rutas', () => {
  beforeEach(() => {
    cy.clearLocalStorage()
  })

  it('muestra los 4 destinos y navega al detalle', () => {
    cy.visit('/')

    cy.findByRole('status').should('be.visible')
    cy.findByText('4 destinos disponibles').should('be.visible')
    cy.findAllByRole('heading', { level: 2 }).should('have.length', 4)

    ;['París', 'Tokio', 'Nueva York', 'Cancún'].forEach((nombre) => {
      cy.findByRole('heading', { name: nombre, level: 2 }).should('be.visible')
    })

    cy.findByRole('heading', { name: 'París', level: 2 }).click()

    cy.location('pathname').should('eq', '/destino/paris')
    cy.findByRole('status').should('be.visible')
    cy.findByRole('heading', { name: /Vuelos/ }).should('be.visible')
    cy.findByRole('heading', { name: /Hoteles/ }).should('be.visible')
    cy.findByRole('heading', { name: 'Air France', level: 3 }).should(
      'be.visible',
    )
    cy.findByRole('heading', { name: 'Hôtel Le Meurice', level: 3 }).should(
      'be.visible',
    )
    cy.findAllByRole('article').should('have.length', 6)
  })

  it('muestra la página 404 y vuelve al inicio', () => {
    cy.visit('/ruta-que-no-existe')

    cy.findByText('404').should('be.visible')
    cy.findByRole('heading', { name: 'Página no encontrada' }).should(
      'be.visible',
    )

    cy.findByRole('link', { name: 'Volver al inicio' }).click()

    cy.location('pathname').should('eq', '/')
    cy.findByText('4 destinos disponibles').should('be.visible')
  })
})
