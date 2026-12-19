import { http } from 'msw'
import { buildDb } from '../db'
import { MAX_PER_GENRE, filterByGenre, isValidIsbn } from '../../domain/books'
import { restErrorResponse } from './errors'

function parseLimit(raw) {
  if (raw === null) return MAX_PER_GENRE
  if (!/^\d+$/.test(raw)) return null
  const limit = Number(raw)
  return limit >= 1 && limit <= MAX_PER_GENRE ? limit : null
}

export const restHandlers = [
  http.get('*/api/books', ({ request }) => {
    const url = new URL(request.url)
    const genre = url.searchParams.get('genre')
    const limit = parseLimit(url.searchParams.get('limit'))
    if (limit === null) return restErrorResponse(400, `"limit" debe ser un entero entre 1 y ${MAX_PER_GENRE}`)

    const { books } = buildDb(new Date())
    if (!genre) return Response.json({ items: books, total: books.length, genre: null })

    const { items, total } = filterByGenre(books, genre, limit)
    return Response.json({ items, total, genre })
  }),

  http.get('*/api/books/:isbn', ({ params }) => {
    const { isbn } = params
    if (!isValidIsbn(isbn)) return restErrorResponse(400, 'ISBN con formato inválido')
    const book = buildDb(new Date()).books.find((b) => b.isbn === isbn)
    if (!book) return restErrorResponse(404, 'Obra no encontrada')
    return Response.json(book)
  }),

  http.get('*/api/genres', () => Response.json({ items: buildDb(new Date()).genres })),
]

/** Handler que fuerza un error en una ruta REST (para tests y Cypress). */
export function restError(path, status) {
  return http.get(`*${path}`, () => restErrorResponse(status))
}
