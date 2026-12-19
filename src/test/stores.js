import { initialCatalogState, useCatalogStore } from '../stores/catalogStore'
import { initialBookDetailState, useBookDetailStore } from '../stores/bookDetailStore'
import { initialLoansState, useLoansStore } from '../stores/loansStore'
import { initialUsersState, useUsersStore } from '../stores/usersStore'

/** Reinicia todos los stores de Zustand al estado inicial entre tests (conserva las acciones). */
const STORES = [
  [useCatalogStore, initialCatalogState],
  [useBookDetailStore, initialBookDetailState],
  [useLoansStore, initialLoansState],
  [useUsersStore, initialUsersState],
]

export function resetStores() {
  for (const [store, initialState] of STORES) store.setState(initialState)
}
