import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import istanbul from 'vite-plugin-istanbul'

const coverage = process.env.VITE_COVERAGE === 'true'

export default defineConfig({
  base: process.env.VITE_BASE ?? '/',
  plugins: [
    react(),
    tailwindcss(),
    coverage &&
      istanbul({
        include: 'src/*',
        exclude: ['node_modules', 'src/**/*.test.*', 'src/test/*', 'src/mocks/browser.js'],
        extension: ['.js', '.jsx'],
        requireEnv: true,
        forceBuildInstrument: true,
      }),
  ].filter(Boolean),
  build: { sourcemap: coverage },
  server: {
    // Los reportes de cobertura y las capturas de Cypress se escriben dentro del proyecto:
    // sin esto, el servidor de desarrollo recarga la página en mitad de las pruebas E2E.
    watch: { ignored: ['**/coverage/**', '**/coverage-e2e/**', '**/.nyc_output/**', '**/cypress/**'] },
  },
  optimizeDeps: {
    // Empaqueta las dependencias al arrancar, y no en la primera visita (evita una recarga).
    include: ['react', 'react-dom/client', 'react-router', 'zustand', 'msw', 'msw/browser', 'graphql'],
  },
})
