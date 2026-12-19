import { ApiError } from '../domain/errors'
import { apiUrl } from './config'

/** Consulta al GraphQL simulado. Lanza ApiError si HTTP no es OK o si la respuesta trae `errors`. */
export async function gqlRequest(query, variables = {}, operationName) {
  let response
  try {
    response = await fetch(apiUrl('graphql'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ query, variables, operationName }),
    })
  } catch {
    throw new ApiError(0, 'NETWORK_ERROR', 'Error de red')
  }

  let body = null
  try {
    body = await response.json()
  } catch {
    // cuerpo vacío o no JSON: se trata según el status
  }

  const firstError = body?.errors?.[0]
  if (!response.ok || firstError) {
    const status = response.ok ? (firstError?.extensions?.status ?? 500) : response.status
    throw new ApiError(status, firstError?.extensions?.code, firstError?.message)
  }
  return body.data
}
