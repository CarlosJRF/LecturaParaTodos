import { http, HttpResponse } from 'msw'
import { server } from '../mocks/node'
import { graphqlError, restError } from '../mocks/handlers'
import { useCatalogStore } from './catalogStore'
import { useBookDetailStore } from './bookDetailStore'
import { useLoansStore } from './loansStore'
import { useUsersStore } from './usersStore'
import { toRequestError } from './requestError'
import { ApiError } from '../domain/errors'

describe('toRequestError', () => {
  it('normaliza ApiError y errores desconocidos', () => {
    expect(toRequestError(new ApiError(404, 'NOT_FOUND'))).toEqual({ status: 404, code: 'NOT_FOUND' })
    expect(toRequestError(new Error('x'))).toEqual({ status: 500, code: 'UNKNOWN' })
  })
})

describe('catalogStore', () => {
  it('estado inicial', () => {
    expect(useCatalogStore.getState()).toMatchObject({ status: 'idle', books: [], total: 0, error: null, genre: null })
  })

  it('fetchBooks pasa por loading y termina en success', async () => {
    const promise = useCatalogStore.getState().fetchBooks()
    expect(useCatalogStore.getState().status).toBe('loading')
    await promise
    expect(useCatalogStore.getState()).toMatchObject({ status: 'success', total: 10 })
    expect(useCatalogStore.getState().books).toHaveLength(10)
  })

  it('fetchBooks con género envía limit=10 y guarda el total', async () => {
    let limit
    server.events.on('request:start', ({ request }) => {
      limit = new URL(request.url).searchParams.get('limit')
    })
    await useCatalogStore.getState().fetchBooks({ genre: 'Novela (Realismo mágico)' })
    server.events.removeAllListeners()
    expect(limit).toBe('10')
    expect(useCatalogStore.getState()).toMatchObject({ status: 'success', total: 2, genre: 'Novela (Realismo mágico)' })
  })

  it.each([400, 500])('fetchBooks guarda el error %s', async (status) => {
    server.use(restError('/api/books', status))
    await useCatalogStore.getState().fetchBooks()
    expect(useCatalogStore.getState()).toMatchObject({ status: 'error', error: { status } })
  })

  it('ignora respuestas obsoletas (gana la última petición)', async () => {
    const first = useCatalogStore.getState().fetchBooks({ genre: 'Poesía épica' })
    const second = useCatalogStore.getState().fetchBooks()
    await Promise.all([first, second])
    expect(useCatalogStore.getState().total).toBe(10)
  })

  it('ignora errores obsoletos', async () => {
    server.use(http.get('*/api/books', ({ request }) =>
      new URL(request.url).searchParams.get('genre') ? HttpResponse.json({ error: {} }, { status: 500 }) : undefined,
    ))
    const first = useCatalogStore.getState().fetchBooks({ genre: 'Poesía épica' })
    const second = useCatalogStore.getState().fetchBooks()
    await Promise.all([first, second])
    expect(useCatalogStore.getState().status).toBe('success')
  })

  it('fetchGenres carga 8 géneros', async () => {
    await useCatalogStore.getState().fetchGenres()
    expect(useCatalogStore.getState()).toMatchObject({ genresStatus: 'success' })
    expect(useCatalogStore.getState().genres).toHaveLength(8)
  })

  it('fetchGenres con error deja la lista vacía', async () => {
    server.use(restError('/api/genres', 500))
    await useCatalogStore.getState().fetchGenres()
    expect(useCatalogStore.getState()).toMatchObject({ genresStatus: 'error', genres: [] })
  })
})

describe('bookDetailStore', () => {
  it('fetchBook carga la obra', async () => {
    await useBookDetailStore.getState().fetchBook('978-987-566-928-4')
    expect(useBookDetailStore.getState().book.title).toBe('1984')
  })

  it.each([
    ['978-0-00-000000-0', 404],
    ['abc', 400],
  ])('fetchBook(%s) → error %s', async (isbn, status) => {
    await useBookDetailStore.getState().fetchBook(isbn)
    expect(useBookDetailStore.getState()).toMatchObject({ status: 'error', error: { status } })
  })

  it('reinicia la obra durante la carga y descarta respuestas obsoletas', async () => {
    await useBookDetailStore.getState().fetchBook('978-987-566-928-4')
    const first = useBookDetailStore.getState().fetchBook('abc')
    expect(useBookDetailStore.getState().book).toBeNull()
    const second = useBookDetailStore.getState().fetchBook('978-84-376-0640-8')
    await Promise.all([first, second])
    expect(useBookDetailStore.getState()).toMatchObject({ status: 'success', book: { title: 'Odisea' } })
  })

  it('descarta éxitos obsoletos', async () => {
    const first = useBookDetailStore.getState().fetchBook('978-84-376-0640-8')
    const second = useBookDetailStore.getState().fetchBook('abc')
    await Promise.all([first, second])
    expect(useBookDetailStore.getState()).toMatchObject({ status: 'error', error: { status: 400 } })
  })
})

describe('loansStore', () => {
  it('fetchLoans carga 11 préstamos', async () => {
    await useLoansStore.getState().fetchLoans()
    expect(useLoansStore.getState().loans).toHaveLength(11)
  })

  it.each([401, 500])('fetchLoans guarda el error %s', async (status) => {
    server.use(graphqlError('GetLoans', status))
    await useLoansStore.getState().fetchLoans()
    expect(useLoansStore.getState()).toMatchObject({ status: 'error', error: { status } })
  })
})

describe('usersStore', () => {
  it('fetchUsers carga 6 usuarios', async () => {
    await useUsersStore.getState().fetchUsers()
    expect(useUsersStore.getState().users).toHaveLength(6)
  })

  it('fetchUsers guarda el error 404', async () => {
    server.use(graphqlError('GetUsers', 404))
    await useUsersStore.getState().fetchUsers()
    expect(useUsersStore.getState()).toMatchObject({ status: 'error', error: { status: 404 } })
  })
})
