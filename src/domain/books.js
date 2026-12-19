export const MAX_PER_GENRE = 10

const ISBN_PATTERN = /^97[89]-\d{1,5}-\d{1,7}-\d{1,7}-\d$/

export function computeAvailability(totalCopies, activeLoans) {
  return {
    borrowedCopies: activeLoans,
    availableCopies: Math.max(totalCopies - activeLoans, 0),
  }
}

const collator = new Intl.Collator('es', { sensitivity: 'base', numeric: true })

export function sortByTitle(books) {
  return [...books].sort((a, b) => collator.compare(a.title, b.title))
}

export function filterByGenre(books, genre, limit = MAX_PER_GENRE) {
  const matching = sortByTitle(books.filter((b) => b.genre === genre))
  return { items: matching.slice(0, limit), total: matching.length }
}

export function deriveGenres(books) {
  const counts = new Map()
  for (const { genre } of books) counts.set(genre, (counts.get(genre) ?? 0) + 1)
  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => collator.compare(a.name, b.name))
}

export function isValidIsbn(isbn) {
  if (typeof isbn !== 'string' || !ISBN_PATTERN.test(isbn)) return false
  return isbn.replace(/-/g, '').length === 13
}
