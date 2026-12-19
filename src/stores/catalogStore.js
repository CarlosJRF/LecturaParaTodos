import { create } from 'zustand'
import { getBooks, getGenres } from '../services/booksApi'
import { MAX_PER_GENRE } from '../domain/books'
import { toRequestError } from './requestError'

export const initialCatalogState = {
  status: 'idle',
  books: [],
  total: 0,
  genre: null,
  error: null,
  genres: [],
  genresStatus: 'idle',
}

let latestRequest = 0

export const useCatalogStore = create((set) => ({
  ...initialCatalogState,

  fetchBooks: async ({ genre } = {}) => {
    const requestId = ++latestRequest
    set({ status: 'loading', error: null, genre: genre || null })
    try {
      const res = await getBooks(genre ? { genre, limit: MAX_PER_GENRE } : {})
      if (requestId !== latestRequest) return
      set({ status: 'success', books: res.items, total: res.total })
    } catch (error) {
      if (requestId !== latestRequest) return
      set({ status: 'error', books: [], total: 0, error: toRequestError(error) })
    }
  },

  fetchGenres: async () => {
    set({ genresStatus: 'loading' })
    try {
      set({ genres: await getGenres(), genresStatus: 'success' })
    } catch {
      set({ genres: [], genresStatus: 'error' })
    }
  },
}))
