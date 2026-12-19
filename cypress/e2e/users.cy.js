describe('US4 · Usuarios y sus libros', () => {
  it('muestra 6 usuarios con sus préstamos', () => {
    cy.visit('/usuarios')
    cy.get('section[aria-labelledby^="user-"]').should('have.length', 6)
    cy.get('section[aria-labelledby="user-u01"]').within(() => {
      cy.contains('h2', 'Ana Torres')
      cy.contains('li', 'Cien años de soledad').should('have.attr', 'data-status', 'por-vencer').and('contain', 'Por vencer')
      cy.contains('li', '1984').should('have.attr', 'data-status', 'al-dia')
    })
  })

  it('401 en GetUsers muestra el mensaje de permiso', () => {
    cy.visit('/')
    cy.get('[aria-label="Obras"] article').should('have.length', 10)
    cy.mockGraphqlError('GetUsers', 401)
    cy.contains('nav a', 'Usuarios').click()
    cy.get('[role="alert"]').should('contain', 'No tienes permiso para consultar esta información en este momento.')
  })
})
