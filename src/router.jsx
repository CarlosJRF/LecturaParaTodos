import { createBrowserRouter } from 'react-router'
import Layout from './components/Layout'
import CatalogPage from './pages/CatalogPage'
import BookDetailPage from './pages/BookDetailPage'
import LoansPage from './pages/LoansPage'
import UsersPage from './pages/UsersPage'
import NotFoundPage from './pages/NotFoundPage'

export const routes = [
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <CatalogPage /> },
      { path: 'libros/:isbn', element: <BookDetailPage /> },
      { path: 'prestamos', element: <LoansPage /> },
      { path: 'usuarios', element: <UsersPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]

export const createAppRouter = () => createBrowserRouter(routes, { basename: import.meta.env.BASE_URL })
