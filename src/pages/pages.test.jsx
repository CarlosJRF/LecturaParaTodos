import { screen, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { server } from '../mocks/node'
import { graphqlError, restError } from '../mocks/handlers'
import { freezeDate, renderRoute } from '../test/utils'

const REALISMO = 'Novela (Realismo mágico)'

describe('CatalogPage (US1, US3)', () => {
  beforeEach(() => freezeDate())

  it('carga y muestra las 10 obras', async () => {
    renderRoute('/')
    expect(screen.getByRole('status')).toHaveTextContent('Cargando…')
    const list = await screen.findByRole('list', { name: 'Obras' })
    expect(within(list).getAllByRole('article')).toHaveLength(10)
    expect(screen.getByRole('heading', { level: 1, name: 'Catálogo de obras' })).toBeInTheDocument()
  })

  it('500 → mensaje y Reintentar recupera el catálogo', async () => {
    server.use(restError('/api/books', 500))
    const { user } = renderRoute('/')
    expect(await screen.findByRole('alert')).toHaveTextContent('Ocurrió un error en el servicio, inténtalo más tarde.')
    expect(screen.getByRole('navigation', { name: 'Principal' })).toBeInTheDocument()
    server.resetHandlers()
    await user.click(screen.getByRole('button', { name: 'Reintentar' }))
    expect(await screen.findAllByRole('article')).toHaveLength(10)
  })

  it('401 → mensaje de permiso', async () => {
    server.use(restError('/api/books', 401))
    renderRoute('/')
    expect(await screen.findByRole('alert')).toHaveTextContent('No tienes permiso para consultar esta información en este momento.')
  })

  it('catálogo vacío', async () => {
    server.use(http.get('*/api/books', () => HttpResponse.json({ items: [], total: 0, genre: null })))
    renderRoute('/')
    expect(await screen.findByText('No hay obras para mostrar')).toBeInTheDocument()
  })

  it('filtra por género desde la URL', async () => {
    renderRoute(`/?genero=${encodeURIComponent(REALISMO)}`)
    const cards = await screen.findAllByRole('article')
    expect(cards.map((c) => within(c).getByRole('heading', { level: 2 }).textContent)).toEqual(['Cien años de soledad', 'Pedro Páramo'])
    expect(cards[0]).toHaveTextContent('Ana Torres · devuelve 20/12/2026')
  })

  it('cambiar de género actualiza la URL y "Todos los géneros" restaura las 10 obras', async () => {
    const { user, router } = renderRoute('/')
    await screen.findAllByRole('article')
    const select = screen.getByLabelText('Género literario')
    await screen.findByRole('option', { name: /Poesía épica/ })

    await user.selectOptions(select, REALISMO)
    expect(router.state.location.search).toContain('genero=')
    await vi.waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(2))

    await user.selectOptions(select, '')
    expect(router.state.location.search).toBe('')
    await vi.waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(10))
  })

  it('género inexistente → estado vacío con opción de ver todos', async () => {
    const { user } = renderRoute('/?genero=Inexistente')
    expect(await screen.findByText('No hay obras para este género')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Ver todos los géneros' }))
    expect(await screen.findAllByRole('article')).toHaveLength(10)
  })

  it('400 → "La solicitud no es válida." con enlace al catálogo', async () => {
    server.use(restError('/api/books', 400))
    renderRoute(`/?genero=${encodeURIComponent(REALISMO)}`)
    expect(await screen.findByRole('alert')).toHaveTextContent('La solicitud no es válida.')
    expect(screen.getByRole('link', { name: 'Volver al catálogo' })).toHaveAttribute('href', '/')
  })
})

describe('LoansPage (US2)', () => {
  beforeEach(() => freezeDate())

  it('muestra 11 préstamos ordenados con alertas en rojo', async () => {
    renderRoute('/prestamos')
    const list = await screen.findByRole('list', { name: 'Préstamos' })
    const cards = within(list).getAllByRole('article')
    expect(cards).toHaveLength(11)
    expect(cards.map((c) => c.dataset.status)).toEqual([
      'vencido',
      'vencido',
      'por-vencer',
      'por-vencer',
      'por-vencer',
      'al-dia',
      'al-dia',
      'al-dia',
      'al-dia',
      'al-dia',
      'al-dia',
    ])
    expect(screen.getByText('3 por vencer · 2 vencidos')).toBeInTheDocument()
    expect(cards[5]).toHaveAccessibleName('Préstamo de Orgullo y prejuicio a Sofía Herrera')
    expect(cards[5].className).not.toMatch(/red/)
  })

  it('401 → mensaje de permiso y Reintentar', async () => {
    server.use(graphqlError('GetLoans', 401))
    const { user } = renderRoute('/prestamos')
    expect(await screen.findByRole('alert')).toHaveTextContent('No tienes permiso')
    server.resetHandlers()
    await user.click(screen.getByRole('button', { name: 'Reintentar' }))
    expect(await screen.findAllByRole('article')).toHaveLength(11)
  })

  it('500 → mensaje del servicio', async () => {
    server.use(graphqlError('GetLoans', 500))
    renderRoute('/prestamos')
    expect(await screen.findByRole('alert')).toHaveTextContent('Ocurrió un error en el servicio')
  })

  it('sin préstamos activos', async () => {
    server.use(http.post('*/graphql', () => HttpResponse.json({ data: { loans: [] } })))
    renderRoute('/prestamos')
    expect(await screen.findByText('No hay préstamos activos')).toBeInTheDocument()
  })
})

describe('UsersPage (US4)', () => {
  beforeEach(() => freezeDate())

  it('muestra 6 usuarios con sus libros', async () => {
    renderRoute('/usuarios')
    const ana = await screen.findByRole('region', { name: 'Ana Torres' })
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(6)
    const items = within(ana).getAllByRole('listitem')
    expect(items).toHaveLength(2)
    expect(items[0]).toHaveTextContent('Cien años de soledad')
    expect(items[0]).toHaveTextContent('ISBN 978-84-204-7183-9')
    expect(items[0]).toHaveTextContent('Devolución: 20/12/2026')
    expect(items[0]).toHaveAttribute('data-status', 'por-vencer')
    expect(items[0].className).toMatch(/red/)
    expect(items[1].className).not.toMatch(/red/)
    expect(within(screen.getByRole('region', { name: 'Diego Castillo' })).getByText('1 libro prestado')).toBeInTheDocument()

    const total = screen.getAllByRole('region').reduce((n, r) => n + within(r).getAllByRole('listitem').length, 0)
    expect(total).toBe(11)
  })

  it('sin préstamos activos', async () => {
    server.use(http.post('*/graphql', () => HttpResponse.json({ data: { users: [] } })))
    renderRoute('/usuarios')
    expect(await screen.findByText('No hay préstamos activos')).toBeInTheDocument()
  })

  it('500 → Reintentar', async () => {
    server.use(graphqlError('GetUsers', 500))
    const { user } = renderRoute('/usuarios')
    expect(await screen.findByRole('alert')).toBeInTheDocument()
    server.resetHandlers()
    await user.click(screen.getByRole('button', { name: 'Reintentar' }))
    expect(await screen.findByRole('region', { name: 'Ana Torres' })).toBeInTheDocument()
  })
})

describe('BookDetailPage (US5)', () => {
  beforeEach(() => freezeDate())

  it('muestra el detalle y los préstamos de la obra', async () => {
    renderRoute('/libros/978-987-566-928-4')
    expect(await screen.findByRole('heading', { level: 1, name: '1984' })).toBeInTheDocument()
    expect(screen.getByText('George Orwell')).toBeInTheDocument()
    expect(screen.getByText('Debolsillo (Colección Contemporánea)')).toBeInTheDocument()
    expect(screen.getByText('Prestadas: 2 · Disponibles: 3 · Total: 5')).toBeInTheDocument()
    const borrowers = within(screen.getByRole('list', { name: 'Usuarios con copia prestada' })).getAllByRole('listitem')
    expect(borrowers).toHaveLength(2)
    expect(borrowers[0]).toHaveTextContent('Jorge Ramírez')
  })

  it('ISBN inexistente → "No encontramos esta obra."', async () => {
    const { user, router } = renderRoute('/libros/978-0-00-000000-0')
    expect(await screen.findByRole('alert')).toHaveTextContent('No encontramos esta obra.')
    await user.click(within(screen.getByRole('alert')).getByRole('link', { name: 'Volver al catálogo' }))
    expect(router.state.location.pathname).toBe('/')
  })

  it('ISBN mal formado → 400', async () => {
    renderRoute('/libros/abc')
    expect(await screen.findByRole('alert')).toHaveTextContent('La solicitud no es válida.')
  })

  it('500 → Reintentar', async () => {
    server.use(restError('/api/books/:isbn', 500))
    const { user } = renderRoute('/libros/978-987-566-928-4')
    expect(await screen.findByRole('alert')).toBeInTheDocument()
    server.resetHandlers()
    await user.click(screen.getByRole('button', { name: 'Reintentar' }))
    expect(await screen.findByRole('heading', { level: 1, name: '1984' })).toBeInTheDocument()
  })

  it('se llega desde la tarjeta del catálogo', async () => {
    const { user } = renderRoute('/')
    await user.click(await screen.findByRole('link', { name: 'Ver detalle de 1984' }))
    expect(await screen.findByRole('heading', { level: 1, name: '1984' })).toBeInTheDocument()
  })
})
