export class ApiError extends Error {
  constructor(status, code = 'UNKNOWN', message = `Error ${status}`) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

const SERVICE_ERROR = 'Ocurrió un error en el servicio, inténtalo más tarde.'

export function getErrorMessage(status, context) {
  switch (status) {
    case 400:
      return 'La solicitud no es válida.'
    case 401:
      return 'No tienes permiso para consultar esta información en este momento.'
    case 404:
      return context === 'book' ? 'No encontramos esta obra.' : 'No encontramos la información solicitada.'
    default:
      return SERVICE_ERROR
  }
}

/** 400 y 404 ofrecen volver al catálogo; el resto (401, 500, red…) ofrece reintentar. */
export function getErrorAction(status) {
  return status === 400 || status === 404 ? 'home' : 'retry'
}
