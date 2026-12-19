import { screen, within } from '@testing-library/react'
import { renderRoute } from '../test/utils'

describe('Layout y navegación', () => {
  it('muestra cabecera y navegación sin pedir login', async () => {
    renderRoute('/')
    expect(screen.getByRole('link', { name: /LecturaParaTodos/ })).toBeInTheDocument()
    const nav = screen.getByRole('navigation', { name: 'Principal' })
    expect(within(nav).getByRole('link', { name: 'Catálogo' })).toHaveAttribute('href', '/')
    expect(within(nav).getByRole('link', { name: 'Préstamos' })).toHaveAttribute('href', '/prestamos')
    expect(within(nav).getByRole('link', { name: 'Usuarios' })).toHaveAttribute('href', '/usuarios')
    expect(screen.queryByLabelText(/contraseña/i)).not.toBeInTheDocument()
  })

  it('marca el enlace activo y navega entre vistas', async () => {
    const { user } = renderRoute('/')
    const nav = screen.getByRole('navigation', { name: 'Principal' })
    expect(within(nav).getByRole('link', { name: 'Catálogo' })).toHaveAttribute('aria-current', 'page')

    await user.click(within(nav).getByRole('link', { name: 'Préstamos' }))
    expect(within(nav).getByRole('link', { name: 'Préstamos' })).toHaveAttribute('aria-current', 'page')
    expect(within(nav).getByRole('link', { name: 'Catálogo' })).not.toHaveAttribute('aria-current')
  })
})

describe('NotFoundPage', () => {
  it('ruta inexistente muestra "Página no encontrada" y mantiene la navegación', async () => {
    const { user, router } = renderRoute('/no-existe')
    expect(screen.getByRole('heading', { name: 'Página no encontrada' })).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Principal' })).toBeInTheDocument()
    await user.click(screen.getByRole('link', { name: 'Volver al catálogo' }))
    expect(router.state.location.pathname).toBe('/')
  })
})
