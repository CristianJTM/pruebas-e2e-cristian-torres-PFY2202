import { setupServer } from 'msw/node'
import { handlers } from '../mocks/handlers.js'

// Servidor MSW para tests: reutiliza los MISMOS handlers que usa la app
// (fuente única, sin duplicar definiciones de mock).
export const server = setupServer(...handlers)
