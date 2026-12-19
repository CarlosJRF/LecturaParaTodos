import {
  ALERT_WINDOW_MS,
  STATUS_LABELS,
  computeReturnDate,
  formatRemaining,
  getDueMoment,
  getLoanStatus,
  isAlert,
  sortByReturnDate,
} from './loans'

const HOUR = 60 * 60 * 1000

describe('loans', () => {
  it('computeReturnDate = loanDate + daysRequested', () => {
    expect(computeReturnDate('2026-12-10', 7)).toBe('2026-12-17')
  })

  it('getDueMoment es el final del día local', () => {
    const due = getDueMoment('2026-12-17')
    expect(due).toEqual(new Date(2026, 11, 17, 23, 59, 59, 999))
  })

  describe('getLoanStatus', () => {
    const returnDate = '2026-12-20'
    const due = getDueMoment(returnDate).getTime()

    it('exactamente 48 h antes del vencimiento → por-vencer', () => {
      expect(getLoanStatus(returnDate, new Date(due - ALERT_WINDOW_MS))).toBe('por-vencer')
    })

    it('48 h + 1 min antes → al-dia', () => {
      expect(getLoanStatus(returnDate, new Date(due - ALERT_WINDOW_MS - 60_000))).toBe('al-dia')
    })

    it('justo en el vencimiento → por-vencer', () => {
      expect(getLoanStatus(returnDate, new Date(due))).toBe('por-vencer')
    })

    it('1 ms después del vencimiento → vencido', () => {
      expect(getLoanStatus(returnDate, new Date(due + 1))).toBe('vencido')
    })

    it('usa la hora actual por defecto', () => {
      vi.useFakeTimers()
      vi.setSystemTime(new Date(2026, 11, 1))
      expect(getLoanStatus(returnDate)).toBe('al-dia')
    })
  })

  describe('formatRemaining', () => {
    const returnDate = '2026-12-20'
    const due = getDueMoment(returnDate).getTime()
    const at = (ms) => formatRemaining(returnDate, new Date(due - ms))

    it('días y horas', () => {
      expect(at(29 * HOUR)).toBe('1 día y 5 horas')
      expect(at(49 * HOUR)).toBe('2 días y 1 hora')
    })

    it('días exactos', () => {
      expect(at(48 * HOUR)).toBe('2 días')
      expect(at(24 * HOUR)).toBe('1 día')
    })

    it('solo horas', () => {
      expect(at(7 * HOUR)).toBe('7 horas')
      expect(at(1 * HOUR)).toBe('1 hora')
    })

    it('menos de 1 hora', () => {
      expect(at(10 * 60_000)).toBe('menos de 1 hora')
    })

    it('vencido → cadena vacía', () => {
      expect(at(-1)).toBe('')
    })

    it('usa la hora actual por defecto', () => {
      vi.useFakeTimers()
      vi.setSystemTime(new Date(due - 3 * HOUR))
      expect(formatRemaining(returnDate)).toBe('3 horas')
    })
  })

  it('isAlert solo para por-vencer y vencido', () => {
    expect(isAlert('por-vencer')).toBe(true)
    expect(isAlert('vencido')).toBe(true)
    expect(isAlert('al-dia')).toBe(false)
  })

  it('STATUS_LABELS en español', () => {
    expect(STATUS_LABELS).toEqual({ 'al-dia': 'Al día', 'por-vencer': 'Por vencer', vencido: 'Vencido' })
  })

  it('sortByReturnDate ordena ascendente sin mutar', () => {
    const loans = [{ id: 'b', returnDate: '2026-12-20' }, { id: 'a', returnDate: '2026-12-01' }, { id: 'c', returnDate: '2026-12-20' }]
    const sorted = sortByReturnDate(loans)
    expect(sorted.map((l) => l.id)).toEqual(['a', 'b', 'c'])
    expect(loans[0].id).toBe('b')
  })
})
