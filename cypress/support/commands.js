/**
 * El mock MSW corre en un service worker, que atiende las peticiones antes de que lleguen a la
 * red: cy.intercept no las ve. Estos comandos sobrescriben handlers en el worker expuesto en
 * window.__msw (src/mocks/browser.js) para forzar errores.
 */
const msw = () =>
  cy
    .window({ log: false })
    .its('__msw', { log: false, timeout: 10000 })

Cypress.Commands.add('mockRestError', (path, status) => {
  msw().then(({ worker, restError }) => worker.use(restError(path, status)))
})

Cypress.Commands.add('mockGraphqlError', (operationName, status) => {
  msw().then(({ worker, graphqlError }) => worker.use(graphqlError(operationName, status)))
})

Cypress.Commands.add('resetMocks', () => {
  msw().then(({ worker }) => worker.resetHandlers())
})

/** Sin desplazamiento horizontal en el viewport actual. */
Cypress.Commands.add('assertNoHorizontalScroll', () => {
  cy.document().then((doc) => {
    expect(doc.documentElement.scrollWidth, 'scrollWidth').to.be.at.most(doc.documentElement.clientWidth)
  })
})
