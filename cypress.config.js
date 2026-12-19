import { defineConfig } from 'cypress'
import codeCoverageTask from '@cypress/code-coverage/task'

export default defineConfig({
  e2e: {
    baseUrl: 'http://localhost:4173',
    video: false,
    // Margen para el primer arranque del servidor de desarrollo (npm run e2e:open / npm run dev).
    defaultCommandTimeout: 15000,
    setupNodeEvents(on, config) {
      codeCoverageTask(on, config)
      return config
    },
  },
})
