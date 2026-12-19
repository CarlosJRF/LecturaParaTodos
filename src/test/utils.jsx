import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RouterProvider, createMemoryRouter } from 'react-router'
import { routes } from '../router'

/** Monta la app completa (Layout + rutas) en la ruta indicada. */
export function renderRoute(path = '/') {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  const user = userEvent.setup()
  return { router, user, ...render(<RouterProvider router={router} />) }
}

/** Fija solo la fecha (no los temporizadores) para no interferir con MSW ni user-event. */
export function freezeDate(date = new Date(2026, 11, 19, 10, 0)) {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(date)
  return date
}
