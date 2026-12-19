import { ApiError, getErrorAction, getErrorMessage } from './errors'

describe('errors', () => {
  it('ApiError conserva status y code', () => {
    const err = new ApiError(404, 'NOT_FOUND', 'Obra no encontrada')
    expect(err).toBeInstanceOf(Error)
    expect(err.name).toBe('ApiError')
    expect(err.status).toBe(404)
    expect(err.code).toBe('NOT_FOUND')
    expect(err.message).toBe('Obra no encontrada')
  })

  it('ApiError tiene valores por defecto', () => {
    const err = new ApiError(500)
    expect(err.code).toBe('UNKNOWN')
    expect(err.message).toBe('Error 500')
  })

  it.each([
    [400, undefined, 'La solicitud no es válida.'],
    [401, undefined, 'No tienes permiso para consultar esta información en este momento.'],
    [404, 'book', 'No encontramos esta obra.'],
    [404, undefined, 'No encontramos la información solicitada.'],
    [500, undefined, 'Ocurrió un error en el servicio, inténtalo más tarde.'],
    [503, undefined, 'Ocurrió un error en el servicio, inténtalo más tarde.'],
    [undefined, undefined, 'Ocurrió un error en el servicio, inténtalo más tarde.'],
  ])('getErrorMessage(%s, %s)', (status, context, expected) => {
    expect(getErrorMessage(status, context)).toBe(expected)
  })

  it.each([
    [400, 'home'],
    [404, 'home'],
    [401, 'retry'],
    [500, 'retry'],
    [0, 'retry'],
  ])('getErrorAction(%s) → %s', (status, action) => {
    expect(getErrorAction(status)).toBe(action)
  })
})
