import { buildDb } from './db'
import { getLoanStatus } from '../domain/loans'

const NOW = new Date(2026, 11, 19, 10, 0)

describe('buildDb', () => {
  const db = buildDb(NOW)

  it('resuelve fechas relativas a hoy', () => {
    const l01 = db.loans.find((l) => l.id === 'L01')
    expect(l01.loanDate).toBe('2026-12-06')
    expect(l01.returnDate).toBe('2026-12-20')
    expect(l01.user).toEqual({ id: 'u01', name: 'Ana Torres' })
    expect(l01.book).toMatchObject({ isbn: '978-84-204-7183-9', title: 'Cien años de soledad' })
  })

  it('mantiene los invariantes de copias en cada obra', () => {
    expect(db.books).toHaveLength(10)
    for (const book of db.books) {
      expect(book.borrowedCopies + book.availableCopies).toBe(book.totalCopies)
      expect(book.borrowers).toHaveLength(book.borrowedCopies)
    }
  })

  it('El Principito no tiene copias disponibles', () => {
    const principito = db.books.find((b) => b.title === 'El Principito')
    expect(principito.availableCopies).toBe(0)
    expect(principito.borrowers.map((b) => b.userName)).toEqual(['Diego Castillo', 'Luis Fernández'])
  })

  it('incluye 3 por vencer, 2 vencidos y 6 al día', () => {
    const counts = db.loans.reduce((acc, l) => {
      const s = getLoanStatus(l.returnDate, NOW)
      acc[s] = (acc[s] ?? 0) + 1
      return acc
    }, {})
    expect(counts).toEqual({ 'por-vencer': 3, vencido: 2, 'al-dia': 6 })
  })

  it('genera 8 géneros y usuarios con préstamos', () => {
    expect(db.genres).toHaveLength(8)
    expect(db.users).toHaveLength(6)
    expect(db.users.find((u) => u.id === 'u01').loans).toHaveLength(2)
  })

  it('usa la fecha actual por defecto', () => {
    vi.useFakeTimers()
    vi.setSystemTime(NOW)
    expect(buildDb().loans.find((l) => l.id === 'L01').loanDate).toBe('2026-12-06')
  })

  it('falla si un préstamo referencia datos inexistentes', () => {
    expect(() => buildDb(NOW, { loans: [{ id: 'X', userId: 'nope', isbn: '978-84-204-7183-9', daysAgo: 1, daysRequested: 1 }] })).toThrow(
      /referencia inválida/,
    )
  })
})
