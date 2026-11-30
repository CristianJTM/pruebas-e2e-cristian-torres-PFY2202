import '@testing-library/jest-dom/vitest'
import { afterAll, afterEach, beforeAll, beforeEach } from 'vitest'
import { cleanup, configure } from '@testing-library/react'
import { server } from './server.js'

// Los handlers simulan 1s de latencia: damos margen a findBy*/waitFor para
// evitar flakes (el default de RTL es 1000 ms, justo al límite).
configure({ asyncUtilTimeout: 3000 })

// jsdom no implementa scrollTo y AppLayout lo invoca al cambiar de ruta.
window.scrollTo = () => {}

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }))

beforeEach(() => {
  localStorage.clear()
})

afterEach(() => {
  server.resetHandlers()
  cleanup()
  localStorage.clear()
})

afterAll(() => server.close())
