import { setupWorker } from 'msw/browser'
import { http, HttpResponse } from 'msw'
import { handlers, graphqlError, restError } from './handlers'

export const worker = setupWorker(...handlers)

export async function startMockWorker() {
  if (window.Cypress) {
    // Cypress no ve las peticiones que atiende el service worker (cy.intercept):
    // se expone el worker para forzar errores desde los tests E2E.
    window.__msw = { worker, http, HttpResponse, restError, graphqlError }
  }
  await worker.start({
    serviceWorker: { url: `${import.meta.env.BASE_URL}mockServiceWorker.js` },
    onUnhandledRequest: 'bypass',
    quiet: true,
  })
}
