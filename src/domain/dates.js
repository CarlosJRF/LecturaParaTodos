const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/

/**
 * Convierte 'YYYY-MM-DD' en un Date a las 00:00 de la hora local.
 * Nunca usar `new Date('YYYY-MM-DD')`: lo interpreta como UTC.
 */
export function parseLocalDate(iso) {
  const match = ISO_DATE.exec(iso ?? '')
  if (!match) throw new TypeError(`Fecha inválida: ${iso}`)
  const [, y, m, d] = match
  return new Date(Number(y), Number(m) - 1, Number(d))
}

const pad = (n) => String(n).padStart(2, '0')

export function toISODate(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function addDays(iso, days) {
  const date = parseLocalDate(iso)
  date.setDate(date.getDate() + days)
  return toISODate(date)
}

export function formatDate(iso) {
  const date = parseLocalDate(iso)
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`
}

export function todayISO(now = new Date()) {
  return toISODate(now)
}
