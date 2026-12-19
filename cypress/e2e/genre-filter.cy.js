const REALISMO = 'Novela (Realismo mágico)'

describe('US3 · Filtro por género', () => {
  it('filtra, conserva el filtro en la URL y lo restaura', () => {
    cy.visit('/')
    cy.get('[aria-label="Obras"] article').should('have.length', 10)
    cy.get('#genre-filter option').should('have.length', 9)

    cy.get('#genre-filter').select(REALISMO)
    cy.location('search').should('contain', 'genero=')
    cy.get('[aria-label="Obras"] article').should('have.length', 2)
    cy.contains('article', 'Cien años de soledad').within(() => {
      cy.contains('Ana Torres')
      cy.contains('Luis Fernández')
    })
    cy.contains('article', 'Pedro Páramo').should('contain', 'Sofía Herrera')

    cy.reload()
    cy.get('#genre-filter').should('have.value', REALISMO)
    cy.get('[aria-label="Obras"] article').should('have.length', 2)

    cy.get('#genre-filter').select('Todos los géneros')
    cy.get('[aria-label="Obras"] article').should('have.length', 10)

    cy.go('back')
    cy.get('[aria-label="Obras"] article').should('have.length', 2)
    cy.go('forward')
    cy.get('[aria-label="Obras"] article').should('have.length', 10)
  })

  it('un género inexistente muestra el estado vacío', () => {
    cy.visit('/?genero=Inexistente')
    cy.contains('No hay obras para este género')
    cy.contains('button', 'Ver todos los géneros').click()
    cy.get('[aria-label="Obras"] article').should('have.length', 10)
  })
})
