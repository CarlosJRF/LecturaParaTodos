import { ApiError } from '../domain/errors'
import { apiUrl } from './config'

async function readJson(response) {
  try {
    return await response.json()
  } catch {
    return null
  }
}

/** GET a la API REST simulada. Lanza ApiError ante cualquier respuesta no-OK o fallo de red. */
export async function getJson(path) {
  let response
  try {
    response = await fetch(apiUrl(`api${path}`), { headers: { Accept: 'application/json' } })
  } catch {
    throw new ApiError(0, 'NETWORK_ERROR', 'Error de red')
  }
  const body = await readJson(response)
  if (!response.ok) {
    throw new ApiError(response.status, body?.error?.code, body?.error?.message)
  }
  return body
}
