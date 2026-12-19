import { create } from 'zustand'
import { getBook } from '../services/booksApi'
import { toRequestError } from './requestError'

export const initialBookDetailState = { status: 'idle', book: null, error: null }

let latestRequest = 0

export const useBookDetailStore = create((set) => ({
  ...initialBookDetailState,

  fetchBook: async (isbn) => {
    const requestId = ++latestRequest
    set({ status: 'loading', book: null, error: null })
    try {
      const book = await getBook(isbn)
      if (requestId !== latestRequest) return
      set({ status: 'success', book })
    } catch (error) {
      if (requestId !== latestRequest) return
      set({ status: 'error', error: toRequestError(error) })
    }
  },
}))
