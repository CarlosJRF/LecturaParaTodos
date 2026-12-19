import { addDays, formatDate, parseLocalDate, toISODate, todayISO } from './dates'

describe('dates', () => {
  it('parseLocalDate interpreta la fecha en hora local, sin desfase UTC', () => {
    const date = parseLocalDate('2026-12-17')
    expect(date.getFullYear()).toBe(2026)
    expect(date.getMonth()).toBe(11)
    expect(date.getDate()).toBe(17)
    expect(date.getHours()).toBe(0)
  })

  it('parseLocalDate rechaza formatos inválidos', () => {
    expect(() => parseLocalDate('17/12/2026')).toThrow(TypeError)
    expect(() => parseLocalDate(undefined)).toThrow(TypeError)
  })

  it('toISODate rellena con ceros', () => {
    expect(toISODate(new Date(2026, 0, 5))).toBe('2026-01-05')
  })

  it('addDays suma días de calendario, incluso cruzando mes y año', () => {
    expect(addDays('2026-12-10', 7)).toBe('2026-12-17')
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02')
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28')
  })

  it('formatDate devuelve dd/mm/aaaa', () => {
    expect(formatDate('2026-12-17')).toBe('17/12/2026')
  })

  it('todayISO usa la fecha local de "now"', () => {
    expect(todayISO(new Date(2026, 11, 19, 23, 30))).toBe('2026-12-19')
  })

  it('todayISO usa la fecha actual por defecto', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 4, 2, 10))
    expect(todayISO()).toBe('2026-05-02')
  })
})
