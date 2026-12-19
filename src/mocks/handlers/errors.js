import { HttpResponse } from 'msw'

const CODES = {
  400: 'BAD_REQUEST',
  401: 'UNAUTHORIZED',
  404: 'NOT_FOUND',
  500: 'INTERNAL_ERROR',
}

const MESSAGES = {
  400: 'Solicitud inválida',
  401: 'No autorizado',
  404: 'No encontrado',
  500: 'Error interno del servicio',
}

export const codeFor = (status) => CODES[status] ?? 'INTERNAL_ERROR'

/** Respuesta de error REST (contracts/rest-api.md). */
export function restErrorResponse(status, message = MESSAGES[status] ?? MESSAGES[500]) {
  return HttpResponse.json({ error: { status, code: codeFor(status), message } }, { status })
}

/** Respuesta de error GraphQL (contracts/schema.graphql). */
export function graphqlErrorResponse(status, message = MESSAGES[status] ?? MESSAGES[500]) {
  return HttpResponse.json({ errors: [{ message, extensions: { code: codeFor(status), status } }] }, { status })
}
