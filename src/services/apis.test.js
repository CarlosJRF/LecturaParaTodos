import { http, HttpResponse } from 'msw'
import { server } from '../mocks/node'
import { getBook, getBooks, getGenres } from './booksApi'
import { getLoans, getUsers } from './loansApi'

describe('booksApi', () => {
  it('getBooks sin filtro devuelve el catálogo', async () => {
    const res = await getBooks()
    expect(res.total).toBe(10)
    expect(res.genre).toBeNull()
  })

  it('getBooks con género envía genre y limit', async () => {
    let url
    server.use(
      http.get('*/api/books', ({ request }) => {
        url = new URL(request.url)
        return HttpResponse.json({ items: [], total: 0, genre: 'Poesía épica' })
      }),
    )
    await getBooks({ genre: 'Poesía épica', limit: 10 })
    expect(url.searchParams.get('genre')).toBe('Poesía épica')
    expect(url.searchParams.get('limit')).toBe('10')
  })

  it('getBooks omite género vacío y limit sin género', async () => {
    let url
    server.use(
      http.get('*/api/books', ({ request }) => {
        url = new URL(request.url)
        return HttpResponse.json({ items: [], total: 0, genre: null })
      }),
    )
    await getBooks({ genre: '', limit: 10 })
    expect(url.search).toBe('')
  })

  it('getBook devuelve una obra', async () => {
    const book = await getBook('978-987-566-928-4')
    expect(book.title).toBe('1984')
  })

  it('getGenres devuelve la lista', async () => {
    expect(await getGenres()).toHaveLength(8)
  })
})

describe('loansApi', () => {
  it('getLoans envía GetLoans y devuelve los préstamos', async () => {
    let operationName
    server.events.on('request:start', async ({ request }) => {
      if (request.method === 'POST') operationName = (await request.clone().json()).operationName
    })
    const loans = await getLoans()
    server.events.removeAllListeners()
    expect(operationName).toBe('GetLoans')
    expect(loans).toHaveLength(11)
    expect(loans[0]).toHaveProperty('user.name')
    expect(loans[0]).toHaveProperty('book.isbn')
  })

  it('getUsers devuelve usuarios con préstamos', async () => {
    const users = await getUsers()
    expect(users).toHaveLength(6)
    expect(users[0].loans[0]).toHaveProperty('book.title')
  })
})
