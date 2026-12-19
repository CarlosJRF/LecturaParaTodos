import { server } from '../node'
import { restError } from './rest'

const get = async (path) => {
  const res = await fetch(`http://localhost/api${path}`)
  return { status: res.status, body: await res.json() }
}

describe('REST mock (contracts/rest-api.md)', () => {
  it('GET /api/books devuelve el catálogo completo ordenado por título', async () => {
    const { status, body } = await get('/books')
    expect(status).toBe(200)
    expect(body.total).toBe(10)
    expect(body.genre).toBeNull()
    expect(body.items).toHaveLength(10)
    expect(body.items[0].title).toBe('1984')
    expect(body.items[0]).toMatchObject({ totalCopies: 5, borrowedCopies: 2, availableCopies: 3 })
  })

  it('filtra por género', async () => {
    const { body } = await get(`/books?genre=${encodeURIComponent('Novela (Realismo mágico)')}`)
    expect(body.items.map((b) => b.title)).toEqual(['Cien años de soledad', 'Pedro Páramo'])
    expect(body.total).toBe(2)
    expect(body.genre).toBe('Novela (Realismo mágico)')
  })

  it('género inexistente → 200 vacío', async () => {
    const { status, body } = await get('/books?genre=Inexistente')
    expect(status).toBe(200)
    expect(body).toEqual({ items: [], total: 0, genre: 'Inexistente' })
  })

  it('respeta un limit válido', async () => {
    const { body } = await get(`/books?genre=${encodeURIComponent('Novela (Realismo mágico)')}&limit=1`)
    expect(body.items).toHaveLength(1)
    expect(body.total).toBe(2)
  })

  it.each(['abc', '0', '11'])('limit=%s → 400', async (limit) => {
    const { status, body } = await get(`/books?genre=X&limit=${limit}`)
    expect(status).toBe(400)
    expect(body.error).toMatchObject({ status: 400, code: 'BAD_REQUEST' })
  })

  it('GET /api/books/:isbn devuelve el detalle con prestatarios', async () => {
    const { status, body } = await get('/books/978-84-204-7183-9')
    expect(status).toBe(200)
    expect(body.title).toBe('Cien años de soledad')
    expect(body.borrowers).toHaveLength(2)
  })

  it('ISBN mal formado → 400', async () => {
    const { status, body } = await get('/books/abc')
    expect(status).toBe(400)
    expect(body.error.code).toBe('BAD_REQUEST')
  })

  it('ISBN inexistente → 404', async () => {
    const { status, body } = await get('/books/978-0-00-000000-0')
    expect(status).toBe(404)
    expect(body.error).toMatchObject({ status: 404, code: 'NOT_FOUND' })
  })

  it('GET /api/genres devuelve 8 géneros ordenados', async () => {
    const { body } = await get('/genres')
    expect(body.items).toHaveLength(8)
    expect(body.items[0]).toEqual({ name: 'Novela (Antinovela / Surrealismo)', count: 1 })
  })

  it.each([
    [401, 'UNAUTHORIZED'],
    [500, 'INTERNAL_ERROR'],
    [418, 'INTERNAL_ERROR'],
  ])('restError fuerza %s', async (status, code) => {
    server.use(restError('/api/books', status))
    const res = await get('/books')
    expect(res.status).toBe(status)
    expect(res.body.error.code).toBe(code)
  })
})
