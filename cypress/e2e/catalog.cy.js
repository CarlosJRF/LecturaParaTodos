describe('US1 · Catálogo', () => {
  beforeEach(() => cy.visit('/'))

  it('muestra las 10 obras sin login', () => {
    cy.contains('h1', 'Catálogo de obras')
    cy.get('[aria-label="Obras"] article').should('have.length', 10)
  })

  it('cada tarjeta tiene los datos de la obra y sus copias', () => {
    cy.contains('article', 'Cien años de soledad').within(() => {
      cy.contains('Gabriel García Márquez')
      cy.contains('978-84-204-7183-9')
      cy.contains('2017')
      cy.contains('Alfaguara (Edición Conmemorativa RAE y ASALE)')
      cy.contains('Novela (Realismo mágico)')
      cy.contains('Prestadas: 2 · Disponibles: 2')
    })
  })

  it('El Principito no tiene copias disponibles', () => {
    cy.contains('article', 'El Principito').within(() => {
      cy.contains('Prestadas: 2 · Disponibles: 0')
      cy.contains('Sin copias disponibles')
    })
  })

  it('en 320 px no hay desplazamiento horizontal', () => {
    cy.viewport(320, 640)
    cy.get('[aria-label="Obras"] article').should('have.length', 10)
    cy.assertNoHorizontalScroll()
  })
})
