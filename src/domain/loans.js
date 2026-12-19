import { addDays, parseLocalDate } from './dates'

const HOUR_MS = 60 * 60 * 1000
const DAY_MS = 24 * HOUR_MS

export const ALERT_WINDOW_MS = 48 * HOUR_MS

export const STATUS_LABELS = {
  'al-dia': 'Al día',
  'por-vencer': 'Por vencer',
  vencido: 'Vencido',
}

export function computeReturnDate(loanDate, daysRequested) {
  return addDays(loanDate, daysRequested)
}

/** Un préstamo vence al final (23:59:59.999, hora local) de su fecha de devolución. */
export function getDueMoment(returnDate) {
  const due = parseLocalDate(returnDate)
  due.setHours(23, 59, 59, 999)
  return due
}

export function getLoanStatus(returnDate, now = new Date()) {
  const remaining = getDueMoment(returnDate).getTime() - now.getTime()
  if (remaining < 0) return 'vencido'
  if (remaining <= ALERT_WINDOW_MS) return 'por-vencer'
  return 'al-dia'
}

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`

export function formatRemaining(returnDate, now = new Date()) {
  const remaining = getDueMoment(returnDate).getTime() - now.getTime()
  if (remaining < 0) return ''
  const days = Math.floor(remaining / DAY_MS)
  const hours = Math.floor((remaining % DAY_MS) / HOUR_MS)
  if (days > 0 && hours > 0) return `${plural(days, 'día', 'días')} y ${plural(hours, 'hora', 'horas')}`
  if (days > 0) return plural(days, 'día', 'días')
  if (hours > 0) return plural(hours, 'hora', 'horas')
  return 'menos de 1 hora'
}

export function isAlert(status) {
  return status === 'por-vencer' || status === 'vencido'
}

export function sortByReturnDate(loans) {
  return [...loans].sort((a, b) => a.returnDate.localeCompare(b.returnDate))
}
