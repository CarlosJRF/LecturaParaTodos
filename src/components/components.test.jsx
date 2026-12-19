import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import BookCard from './BookCard'
import BorrowerList from './BorrowerList'
import GenreFilter from './GenreFilter'
import LoanCard from './LoanCard'
import LoanStatusBadge from './LoanStatusBadge'
import { buildDb } from '../mocks/db'

const NOW = new Date(2026, 11, 19, 10, 0)
const db = buildDb(NOW)
const bookByTitle = (title) => db.books.find((b) => b.title === title)
const loanById = (id) => db.loans.find((l) => l.id === id)

describe('LoanStatusBadge', () => {
  it('Al día, sin rojo', () => {
    render(<LoanStatusBadge returnDate="2026-12-30" now={NOW} />)
    const badge = screen.getByText('Al día')
    expect(badge).toHaveAttribute('data-status', 'al-dia')
    expect(badge.className).not.toMatch(/red/)
  })

  it('Por vencer con tiempo restante y en rojo', () => {
    render(<LoanStatusBadge returnDate="2026-12-19" now={new Date(2026, 11, 19, 17, 0)} />)
    const badge = screen.getByText(/Por vencer/)
    expect(badge).toHaveTextContent('Por vencer · quedan 6 horas')
    expect(badge.className).toMatch(/red/)
  })

  it('Vencido sin tiempo restante', () => {
    render(<LoanStatusBadge returnDate="2026-12-10" now={NOW} />)
    const badge = screen.getByText(/Vencido/)
    expect(badge).toHaveAttribute('data-status', 'vencido')
    expect(badge).not.toHaveTextContent('quedan')
  })

  it('usa la fecha actual por defecto', () => {
    render(<LoanStatusBadge returnDate="2999-01-01" />)
    expect(screen.getByText('Al día')).toBeInTheDocument()
  })
})

describe('BorrowerList', () => {
  it('lista usuarios con fecha de devolución y estado', () => {
    render(<BorrowerList borrowers={bookByTitle('Cien años de soledad').borrowers} now={NOW} />)
    const items = within(screen.getByRole('list', { name: 'Usuarios con copia prestada' })).getAllByRole('listitem')
    expect(items).toHaveLength(2)
    expect(items[0]).toHaveTextContent('Ana Torres · devuelve 20/12/2026')
    expect(items[0]).toHaveAttribute('data-status', 'por-vencer')
    expect(items[0].className).toMatch(/red/)
    expect(items[1]).toHaveTextContent('Luis Fernández')
    expect(items[1].className).not.toMatch(/red/)
  })

  it('sin prestatarios', () => {
    render(<BorrowerList borrowers={[]} />)
    expect(screen.getByText('Sin préstamos activos')).toBeInTheDocument()
  })

  it('usa la fecha actual por defecto', () => {
    render(<BorrowerList borrowers={[{ loanId: 'x', userName: 'Ana', returnDate: '2999-01-01' }]} />)
    expect(screen.getByText('Al día')).toBeInTheDocument()
  })
})

describe('BookCard', () => {
  const renderCard = (book) => render(<MemoryRouter><BookCard book={book} /></MemoryRouter>)

  it('muestra todos los datos de la obra y sus copias', () => {
    renderCard(bookByTitle('Cien años de soledad'))
    const card = screen.getByRole('article')
    expect(within(card).getByRole('heading', { name: 'Cien años de soledad' })).toBeInTheDocument()
    expect(card).toHaveTextContent('Gabriel García Márquez')
    expect(card).toHaveTextContent('978-84-204-7183-9')
    expect(card).toHaveTextContent('2017')
    expect(card).toHaveTextContent('Alfaguara (Edición Conmemorativa RAE y ASALE)')
    expect(card).toHaveTextContent('Novela (Realismo mágico)')
    expect(card).toHaveTextContent('Prestadas: 2 · Disponibles: 2')
    expect(screen.queryByText('Sin copias disponibles')).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ver detalle de Cien años de soledad' })).toHaveAttribute('href', '/libros/978-84-204-7183-9')
  })

  it('indica "Sin copias disponibles"', () => {
    renderCard(bookByTitle('El Principito'))
    expect(screen.getByRole('article')).toHaveTextContent('Prestadas: 2 · Disponibles: 0')
    expect(screen.getByText('Sin copias disponibles')).toBeInTheDocument()
  })
})

describe('GenreFilter', () => {
  const genres = db.genres

  it('ofrece "Todos los géneros" y cada género', async () => {
    const onChange = vi.fn()
    render(<GenreFilter genres={genres} value="" onChange={onChange} shown={10} total={10} />)
    const select = screen.getByLabelText('Género literario')
    expect(within(select).getAllByRole('option')).toHaveLength(9)
    expect(within(select).getByRole('option', { name: 'Todos los géneros' })).toBeInTheDocument()
    await userEvent.selectOptions(select, 'Poesía épica')
    expect(onChange).toHaveBeenCalledWith('Poesía épica')
    expect(screen.queryByText(/Mostrando/)).not.toBeInTheDocument()
  })

  it('muestra "Mostrando 10 de N" cuando hay más obras que el límite', () => {
    render(<GenreFilter genres={genres} value="Poesía épica" onChange={() => {}} shown={10} total={14} />)
    expect(screen.getByText('Mostrando 10 de 14 obras')).toBeInTheDocument()
  })

  it('conserva un género desconocido seleccionado', () => {
    render(<GenreFilter genres={genres} value="Inexistente" onChange={() => {}} shown={0} total={0} />)
    expect(screen.getByLabelText('Género literario')).toHaveValue('Inexistente')
  })
})

describe('LoanCard', () => {
  it('muestra todos los datos del préstamo', () => {
    render(<LoanCard loan={loanById('L01')} now={NOW} />)
    const card = screen.getByRole('article', { name: 'Préstamo de Cien años de soledad a Ana Torres' })
    expect(card).toHaveTextContent('Gabriel García Márquez')
    expect(card).toHaveTextContent('ISBN 978-84-204-7183-9')
    expect(card).toHaveTextContent('Prestado: 06/12/2026')
    expect(card).toHaveTextContent('Días solicitados: 14')
    expect(card).toHaveTextContent('Devolución: 20/12/2026')
    expect(card).toHaveAttribute('data-status', 'por-vencer')
    expect(card.className).toMatch(/red/)
  })

  it('vencido en rojo', () => {
    render(<LoanCard loan={loanById('L03')} now={NOW} />)
    const card = screen.getByRole('article')
    expect(card).toHaveAttribute('data-status', 'vencido')
    expect(card).toHaveTextContent('Vencido')
    expect(card.className).toMatch(/red/)
  })

  it('al día sin rojo (vence en 2 días)', () => {
    render(<LoanCard loan={loanById('L06')} now={NOW} />)
    const card = screen.getByRole('article')
    expect(card).toHaveAttribute('data-status', 'al-dia')
    expect(card.className).not.toMatch(/red/)
  })

  it('usa la fecha actual por defecto', () => {
    render(<LoanCard loan={{ ...loanById('L06'), returnDate: '2999-01-01' }} />)
    expect(screen.getByRole('article')).toHaveAttribute('data-status', 'al-dia')
  })
})
