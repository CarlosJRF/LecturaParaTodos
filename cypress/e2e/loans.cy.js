describe('US2 · Préstamos con alerta de vencimiento', () => {
  it('lista 11 préstamos ordenados y destaca en rojo los que vencen en ≤ 48 h', () => {
    cy.visit('/prestamos')
    cy.get('[aria-label="Préstamos"] article').should('have.length', 11).as('cards')
    cy.contains('3 por vencer · 2 vencidos')

    cy.get('@cards').eq(0).should('have.attr', 'data-status', 'vencido').and('have.class', 'bg-red-50').and('contain', 'Vencido')
    cy.get('@cards').eq(1).should('have.attr', 'data-status', 'vencido')
    cy.get('@cards').eq(2).should('have.attr', 'data-status', 'por-vencer').and('contain', 'Por vencer · quedan')

    cy.get('[aria-label="Préstamo de Orgullo y prejuicio a Sofía Herrera"]')
      .should('have.attr', 'data-status', 'al-dia')
      .and('not.have.class', 'bg-red-50')
      .and('contain', 'Al día')
  })

  it('cada préstamo muestra usuario, libro y fechas', () => {
    cy.visit('/prestamos')
    cy.get('[aria-label="Préstamo de Cien años de soledad a Ana Torres"]').within(() => {
      cy.contains('Gabriel García Márquez')
      cy.contains('ISBN 978-84-204-7183-9')
      cy.contains('Prestado:')
      cy.contains('Días solicitados: 14')
      cy.contains('Devolución:')
    })
  })

  it('borde de 48 h con reloj fijo', () => {
    // L04 y L07 vencen "hoy" a las 23:59:59.999: a las 00:00 faltan < 24 h → por vencer.
    // L06 vence en 2 días: a las 00:00:00.000 faltan 72 h → al día.
    const midnight = new Date()
    midnight.setHours(0, 0, 0, 0)
    cy.clock(midnight.getTime(), ['Date'])
    cy.visit('/prestamos')
    cy.get('[aria-label="Préstamo de 1984 a Jorge Ramírez"]').should('have.attr', 'data-status', 'por-vencer')
    cy.get('[aria-label="Préstamo de Orgullo y prejuicio a Sofía Herrera"]').should('have.attr', 'data-status', 'al-dia')
  })

  it('500 en GetLoans muestra el error y la navegación sigue funcionando', () => {
    cy.visit('/')
    cy.get('[aria-label="Obras"] article').should('have.length', 10)
    cy.mockGraphqlError('GetLoans', 500)
    cy.contains('nav a', 'Préstamos').click()
    cy.get('[role="alert"]').should('contain', 'Ocurrió un error en el servicio, inténtalo más tarde.')
    cy.contains('nav a', 'Usuarios').click()
    cy.contains('h2', 'Ana Torres')
  })
})
