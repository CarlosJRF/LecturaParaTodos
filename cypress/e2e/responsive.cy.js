const VIEWPORTS = [
  [320, 1],
  [640, 2],
  [768, 2],
  [1024, 3],
  [1280, 4],
  [1536, 5],
]

/** Cuenta cuántas tarjetas comparten la primera fila. */
const columnsInFirstRow = ($items) => {
  const top = $items[0].getBoundingClientRect().top
  return [...$items].filter((el) => Math.abs(el.getBoundingClientRect().top - top) < 2).length
}

describe('Responsividad mobile-first (5 cortes)', () => {
  VIEWPORTS.forEach(([width, columns]) => {
    it(`${width}px → ${columns} columna(s) y sin scroll horizontal`, () => {
      cy.viewport(width, 900)
      cy.visit('/')
      cy.get('[aria-label="Obras"] > li').should('have.length', 10).then(($items) => {
        expect(columnsInFirstRow($items)).to.eq(columns)
      })
      cy.assertNoHorizontalScroll()

      cy.contains('nav a', 'Préstamos').click()
      cy.get('[aria-label="Préstamos"] article').should('have.length', 11)
      cy.assertNoHorizontalScroll()

      cy.contains('nav a', 'Usuarios').click()
      cy.get('section[aria-labelledby^="user-"]').should('have.length', 6)
      cy.assertNoHorizontalScroll()
    })
  })
})
