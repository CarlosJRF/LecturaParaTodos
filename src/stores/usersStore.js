import { create } from 'zustand'
import { getUsers } from '../services/loansApi'
import { toRequestError } from './requestError'

export const initialUsersState = { status: 'idle', users: [], error: null }

export const useUsersStore = create((set) => ({
  ...initialUsersState,

  fetchUsers: async () => {
    set({ status: 'loading', error: null })
    try {
      set({ status: 'success', users: await getUsers() })
    } catch (error) {
      set({ status: 'error', users: [], error: toRequestError(error) })
    }
  },
}))
