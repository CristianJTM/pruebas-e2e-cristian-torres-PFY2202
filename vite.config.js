import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// `base` cambia según el modo:
//  - desarrollo / build normal -> '/'
//  - build:pages (GitHub Pages) -> '/pruebas-unitarias-cristian-torres-PFY2202/'
export default defineConfig(({ mode }) => ({
  plugins: [react()],
  base: mode === 'pages' ? '/pruebas-unitarias-cristian-torres-PFY2202/' : '/',
}))
