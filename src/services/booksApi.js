import { getJson } from './httpClient'

export function getBooks({ genre, limit } = {}) {
  const params = new URLSearchParams()
  if (genre) params.set('genre', genre)
  if (genre && limit !== undefined) params.set('limit', String(limit))
  const query = params.toString()
  return getJson(`/books${query ? `?${query}` : ''}`)
}

export function getBook(isbn) {
  return getJson(`/books/${encodeURIComponent(isbn)}`)
}

export async function getGenres() {
  const { items } = await getJson('/genres')
  return items
}
