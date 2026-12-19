describe('US5 · Detalle de obra', () => {
  it('se abre desde la tarjeta del catálogo', () => {
    cy.visit('/')
    cy.get('a[aria-label="Ver detalle de 1984"]').click()
    cy.location('pathname').should('eq', '/libros/978-987-566-928-4')
    cy.contains('h1', '1984')
    cy.contains('Prestadas: 2 · Disponibles: 3 · Total: 5')
    cy.get('[aria-label="Usuarios con copia prestada"] li').should('have.length', 2)
  })

  it('un ISBN inexistente muestra "No encontramos esta obra."', () => {
    cy.visit('/libros/978-0-00-000000-0')
    cy.get('[role="alert"]').should('contain', 'No encontramos esta obra.')
    cy.get('[role="alert"]').contains('a', 'Volver al catálogo').click()
    cy.location('pathname').should('eq', '/')
  })
})
