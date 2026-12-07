import { defineConfig } from 'cypress'

export default defineConfig({
  // MSW sirve su worker desde public/mockServiceWorker.js. Evita que Cypress
  // reescriba ese script y altere el registro del service worker.
  modifyObstructiveCode: false,
  e2e: {
    baseUrl: 'http://localhost:5173',
    specPattern: 'cypress/e2e/**/*.cy.js',
    supportFile: 'cypress/support/e2e.js',

    viewportWidth: 1280,
    viewportHeight: 800,

    // Los mocks tienen delay(1000): 6 s dan margen sin usar cy.wait().
    defaultCommandTimeout: 6000,
    pageLoadTimeout: 60000,

    // Aislamiento explícito entre tests.
    testIsolation: true,

    // Artefactos: sin videos para no ensuciar el repo.
    video: false,
    screenshotOnRunFailure: true,

    // Sin reintentos: si algo es flaky, se debe corregir, no ocultar.
    retries: {
      runMode: 0,
      openMode: 0,
    },
  },
})
