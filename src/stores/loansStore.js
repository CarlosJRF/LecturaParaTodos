import { create } from 'zustand'
import { getLoans } from '../services/loansApi'
import { toRequestError } from './requestError'

export const initialLoansState = { status: 'idle', loans: [], error: null }

export const useLoansStore = create((set) => ({
  ...initialLoansState,

  fetchLoans: async () => {
    set({ status: 'loading', error: null })
    try {
      set({ status: 'success', loans: await getLoans() })
    } catch (error) {
      set({ status: 'error', loans: [], error: toRequestError(error) })
    }
  },
}))
