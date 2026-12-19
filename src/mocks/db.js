import { books as seedBooks } from './data/books'
import { users as seedUsers } from './data/users'
import { loans as seedLoans } from './data/loans'
import { addDays, todayISO } from '../domain/dates'
import { computeReturnDate, sortByReturnDate } from '../domain/loans'
import { computeAvailability, deriveGenres, sortByTitle } from '../domain/books'

const collator = new Intl.Collator('es', { sensitivity: 'base' })

/**
 * Construye la "base de datos" simulada con todos los campos derivados,
 * usando las mismas funciones de dominio que la interfaz.
 */
export function buildDb(now = new Date(), seed = {}) {
  const bookList = seed.books ?? seedBooks
  const userList = seed.users ?? seedUsers
  const loanList = seed.loans ?? seedLoans
  const today = todayISO(now)

  const userById = new Map(userList.map((u) => [u.id, u]))
  const bookByIsbn = new Map(bookList.map((b) => [b.isbn, b]))

  const loans = sortByReturnDate(
    loanList.map(({ id, userId, isbn, daysAgo, daysRequested }) => {
      const user = userById.get(userId)
      const book = bookByIsbn.get(isbn)
      if (!user || !book) throw new Error(`Préstamo ${id}: referencia inválida`)
      const loanDate = addDays(today, -daysAgo)
      return {
        id,
        loanDate,
        daysRequested,
        returnDate: computeReturnDate(loanDate, daysRequested),
        user: { id: user.id, name: user.name },
        book: { isbn: book.isbn, title: book.title, author: book.author, genre: book.genre },
      }
    }),
  )

  const books = sortByTitle(
    bookList.map((book) => {
      const bookLoans = loans.filter((l) => l.book.isbn === book.isbn)
      return {
        ...book,
        ...computeAvailability(book.totalCopies, bookLoans.length),
        borrowers: bookLoans.map((l) => ({
          loanId: l.id,
          userId: l.user.id,
          userName: l.user.name,
          loanDate: l.loanDate,
          daysRequested: l.daysRequested,
          returnDate: l.returnDate,
        })),
      }
    }),
  )

  const users = userList
    .map((u) => ({ ...u, loans: loans.filter((l) => l.user.id === u.id) }))
    .filter((u) => u.loans.length > 0)
    .sort((a, b) => collator.compare(a.name, b.name))

  return { books, users, loans, genres: deriveGenres(bookList) }
}
