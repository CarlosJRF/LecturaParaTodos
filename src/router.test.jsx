import { createAppRouter, routes } from './router'

describe('router', () => {
  it('crea el router del navegador con la base de la app', () => {
    const router = createAppRouter()
    expect(router.basename).toBe('/')
    expect(routes[0].children.map((r) => r.path ?? 'index')).toEqual(['index', 'libros/:isbn', 'prestamos', 'usuarios', '*'])
    router.dispose()
  })
})
