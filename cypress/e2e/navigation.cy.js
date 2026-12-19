describe('Navegación', () => {
  it('entra directo sin login y navega por la barra', () => {
    cy.visit('/')
    cy.contains('a', 'LecturaParaTodos').should('be.visible')
    cy.get('input[type="password"]').should('not.exist')

    cy.get('nav[aria-label="Principal"]').within(() => cy.contains('a', 'Préstamos').click())
    cy.location('pathname').should('eq', '/prestamos')
    cy.contains('h1', 'Préstamos activos')

    cy.get('nav[aria-label="Principal"]').within(() => cy.contains('a', 'Usuarios').click())
    cy.location('pathname').should('eq', '/usuarios')
    cy.contains('h1', 'Usuarios con préstamos')

    cy.get('nav[aria-label="Principal"]').within(() => cy.contains('a', 'Catálogo').click())
    cy.location('pathname').should('eq', '/')
  })

  it('una ruta inexistente muestra "Página no encontrada"', () => {
    cy.visit('/no-existe')
    cy.contains('h1', 'Página no encontrada')
    cy.contains('a', 'Volver al catálogo').click()
    cy.location('pathname').should('eq', '/')
  })
})
