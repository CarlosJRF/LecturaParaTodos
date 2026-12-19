const MESSAGES = {
  400: 'La solicitud no es válida.',
  401: 'No tienes permiso para consultar esta información en este momento.',
  404: 'No encontramos la información solicitada.',
  500: 'Ocurrió un error en el servicio, inténtalo más tarde.',
}
const ACTION = { 400: 'Volver al catálogo', 401: 'Reintentar', 404: 'Volver al catálogo', 500: 'Reintentar' }

describe('Errores 400, 401, 404 y 500', () => {
  Object.keys(MESSAGES).forEach((status) => {
    it(`REST /api/books → ${status}`, () => {
      cy.visit('/prestamos')
      cy.get('[aria-label="Préstamos"] article').should('have.length', 11)
      cy.mockRestError('/api/books', Number(status))
      cy.contains('nav a', 'Catálogo').click()
      cy.get('[role="alert"]').should('contain', MESSAGES[status]).and('contain', ACTION[status])
      cy.contains('nav a', 'Préstamos').click()
      cy.get('[aria-label="Préstamos"] article').should('have.length', 11)
    })

    it(`GraphQL GetLoans → ${status}`, () => {
      cy.visit('/')
      cy.get('[aria-label="Obras"] article').should('have.length', 10)
      cy.mockGraphqlError('GetLoans', Number(status))
      cy.contains('nav a', 'Préstamos').click()
      cy.get('[role="alert"]').should('contain', MESSAGES[status]).and('contain', ACTION[status])
      cy.contains('nav a', 'Catálogo').click()
      cy.get('[aria-label="Obras"] article').should('have.length', 10)
    })
  })

  it('Reintentar recupera la vista tras un 500', () => {
    cy.visit('/prestamos')
    cy.get('[aria-label="Préstamos"] article').should('have.length', 11)
    cy.mockGraphqlError('GetLoans', 500)
    cy.contains('nav a', 'Catálogo').click()
    cy.contains('nav a', 'Préstamos').click()
    cy.get('[role="alert"]').should('exist')
    cy.resetMocks()
    cy.contains('button', 'Reintentar').click()
    cy.get('[aria-label="Préstamos"] article').should('have.length', 11)
  })

  it('400 natural: ISBN mal formado', () => {
    cy.visit('/libros/abc')
    cy.get('[role="alert"]').should('contain', MESSAGES[400])
  })

  it('400 natural: consulta GraphQL que no valida contra el esquema', () => {
    cy.visit('/')
    cy.get('[aria-label="Obras"] article').should('have.length', 10)
    // La petición se lanza desde la ventana de la app para que la atienda su service worker.
    cy.window()
      .then((win) =>
        win.eval(`fetch('/graphql', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: '{ loans { precio } }' }),
        }).then(async (res) => ({ status: res.status, body: await res.json() }))`),
      )
      .then(({ status, body }) => {
        expect(status).to.eq(400)
        expect(body.errors[0].extensions.code).to.eq('BAD_REQUEST')
      })
  })
})
