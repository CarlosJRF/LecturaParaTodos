import { ApiError } from '../domain/errors'

/** Normaliza cualquier fallo a { status, code } serializable para el store. */
export function toRequestError(error) {
  if (error instanceof ApiError) return { status: error.status, code: error.code }
  return { status: 500, code: 'UNKNOWN' }
}
