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
})
