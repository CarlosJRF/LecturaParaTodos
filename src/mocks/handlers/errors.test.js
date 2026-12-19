import { codeFor, graphqlErrorResponse, restErrorResponse } from './errors'

describe('respuestas de error del mock', () => {
  it('códigos conocidos y por defecto', () => {
    expect(codeFor(401)).toBe('UNAUTHORIZED')
    expect(codeFor(503)).toBe('INTERNAL_ERROR')
  })

  it('mensajes por defecto para estados desconocidos', async () => {
    expect((await restErrorResponse(503).json()).error.message).toBe('Error interno del servicio')
    const gql = await graphqlErrorResponse(503).json()
    expect(gql.errors[0]).toEqual({ message: 'Error interno del servicio', extensions: { code: 'INTERNAL_ERROR', status: 503 } })
  })
})
