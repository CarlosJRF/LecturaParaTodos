import { http, HttpResponse } from 'msw'
import { server } from '../mocks/node'
import { restError, graphqlError } from '../mocks/handlers'
import { getJson } from './httpClient'
import { gqlRequest } from './graphqlClient'
import { apiUrl } from './config'

describe('apiUrl', () => {
  it('construye URLs absolutas bajo BASE_URL', () => {
    expect(apiUrl('api/books')).toBe(`${window.location.origin}/api/books`)
    expect(apiUrl('/graphql')).toBe(`${window.location.origin}/graphql`)
  })
})

describe('httpClient.getJson', () => {
  it('devuelve el JSON en 200', async () => {
    const body = await getJson('/genres')
    expect(body.items).toHaveLength(8)
  })

  it.each([400, 401, 404, 500])('lanza ApiError(%s)', async (status) => {
    server.use(restError('/api/genres', status))
    await expect(getJson('/genres')).rejects.toMatchObject({ name: 'ApiError', status })
  })

  it('lanza ApiError aunque el cuerpo no sea JSON', async () => {
    server.use(http.get('*/api/genres', () => new HttpResponse('boom', { status: 502 })))
    await expect(getJson('/genres')).rejects.toMatchObject({ status: 502, code: 'UNKNOWN' })
  })

  it('error de red → ApiError(0)', async () => {
    server.use(http.get('*/api/genres', () => HttpResponse.error()))
    await expect(getJson('/genres')).rejects.toMatchObject({ status: 0, code: 'NETWORK_ERROR' })
  })
})

describe('graphqlClient.gqlRequest', () => {
  it('devuelve data', async () => {
    const data = await gqlRequest('query GetLoans { loans { id } }', {}, 'GetLoans')
    expect(data.loans).toHaveLength(11)
  })

  it.each([401, 404, 500])('HTTP %s → ApiError con ese status', async (status) => {
    server.use(graphqlError('GetLoans', status))
    await expect(gqlRequest('query GetLoans { loans { id } }', {}, 'GetLoans')).rejects.toMatchObject({ status })
  })

  it('consulta inválida → ApiError(400)', async () => {
    await expect(gqlRequest('{ loans { nope } }')).rejects.toMatchObject({ status: 400, code: 'BAD_REQUEST' })
  })

  it('200 con errors usa extensions.status', async () => {
    server.use(http.post('*/graphql', () => HttpResponse.json({ errors: [{ message: 'x', extensions: { status: 401 } }] })))
    await expect(gqlRequest('{ loans { id } }')).rejects.toMatchObject({ status: 401 })
  })

  it('200 con errors sin status → 500', async () => {
    server.use(http.post('*/graphql', () => HttpResponse.json({ errors: [{ message: 'x' }] })))
    await expect(gqlRequest('{ loans { id } }')).rejects.toMatchObject({ status: 500 })
  })

  it('cuerpo no JSON con error HTTP', async () => {
    server.use(http.post('*/graphql', () => new HttpResponse('', { status: 503 })))
    await expect(gqlRequest('{ loans { id } }')).rejects.toMatchObject({ status: 503 })
  })

  it('error de red → ApiError(0)', async () => {
    server.use(http.post('*/graphql', () => HttpResponse.error()))
    await expect(gqlRequest('{ loans { id } }')).rejects.toMatchObject({ status: 0 })
  })
})
