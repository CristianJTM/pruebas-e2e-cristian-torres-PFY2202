import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

// Configuración de pruebas unitarias.
// Vitest es equivalente técnico de Jest (misma API: describe/it/expect, vi.fn ≡ jest.fn)
// e integra de forma nativa el ESM y `import.meta.env` de Vite.
export default defineConfig({
  plugins: [react()],
  test: {
    environment: './src/test/jsdom-native-abort.js',
    globals: true,
    setupFiles: ['./src/test/setup.js'],
    css: false,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['src/**/*.{js,jsx}'],
      // Infra (mocks, bootstrap y helpers de test) no es lógica de la app.
      exclude: [
        'src/main.jsx',
        'src/test/**',
        'src/mocks/**',
        'src/**/*.test.{js,jsx}',
      ],
      thresholds: {
        statements: 90,
        functions: 90,
        lines: 90,
        branches: 90,
      },
    },
  },
})
