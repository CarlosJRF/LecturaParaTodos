import { MAX_PER_GENRE, computeAvailability, deriveGenres, filterByGenre, isValidIsbn, sortByTitle } from './books'

const book = (title, genre) => ({ title, genre })

describe('books', () => {
  it('computeAvailability mantiene prestadas + disponibles = total', () => {
    expect(computeAvailability(4, 1)).toEqual({ borrowedCopies: 1, availableCopies: 3 })
    expect(computeAvailability(2, 2)).toEqual({ borrowedCopies: 2, availableCopies: 0 })
  })

  it('computeAvailability nunca devuelve disponibles negativas', () => {
    expect(computeAvailability(1, 3)).toEqual({ borrowedCopies: 3, availableCopies: 0 })
  })

  it('sortByTitle usa orden alfabético en español', () => {
    const sorted = sortByTitle([book('Odisea'), book('1984'), book('El Principito'), book('Ética')])
    expect(sorted.map((b) => b.title)).toEqual(['1984', 'El Principito', 'Ética', 'Odisea'])
  })

  it('filterByGenre limita y devuelve el total previo al límite', () => {
    const books = Array.from({ length: 12 }, (_, i) => book(`Libro ${String(i).padStart(2, '0')}`, 'G'))
    books.push(book('Otro', 'H'))
    const { items, total } = filterByGenre(books, 'G', MAX_PER_GENRE)
    expect(MAX_PER_GENRE).toBe(10)
    expect(total).toBe(12)
    expect(items).toHaveLength(10)
    expect(items[0].title).toBe('Libro 00')
  })

  it('filterByGenre usa el límite por defecto', () => {
    const books = Array.from({ length: 11 }, (_, i) => book(`L${i}`, 'G'))
    expect(filterByGenre(books, 'G').items).toHaveLength(10)
  })

  it('deriveGenres devuelve géneros únicos ordenados con su conteo', () => {
    const genres = deriveGenres([book('a', 'Poesía épica'), book('b', 'Novela (Realismo mágico)'), book('c', 'Novela (Realismo mágico)')])
    expect(genres).toEqual([
      { name: 'Novela (Realismo mágico)', count: 2 },
      { name: 'Poesía épica', count: 1 },
    ])
  })

  it('isValidIsbn valida ISBN-13 con guiones', () => {
    expect(isValidIsbn('978-84-204-7183-9')).toBe(true)
    expect(isValidIsbn('978-987-566-928-4')).toBe(true)
    expect(isValidIsbn('abc')).toBe(false)
    expect(isValidIsbn('978-84-204')).toBe(false)
    expect(isValidIsbn('978-84-204-7183-99')).toBe(false)
    expect(isValidIsbn(undefined)).toBe(false)
  })
})
