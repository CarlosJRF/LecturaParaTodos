import { Link } from 'react-router'
import { getErrorAction, getErrorMessage } from '../../domain/errors'

export default function ErrorState({ status, context, onRetry }) {
  const action = getErrorAction(status)
  return (
    <div role="alert" className="rounded-lg border border-marron/40 bg-tostado/30 px-4 py-8 text-center text-espresso">
      <p className="font-semibold">{getErrorMessage(status, context)}</p>
      <div className="mt-4">
        {action === 'retry' ? (
          <button
            type="button"
            onClick={onRetry}
            className="rounded-md bg-ocre px-4 py-2 font-medium text-white hover:bg-marron focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-espresso"
          >
            Reintentar
          </button>
        ) : (
          <Link
            to="/"
            className="inline-block rounded-md bg-cafe px-4 py-2 font-medium text-tostado hover:bg-espresso focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocre"
          >
            Volver al catálogo
          </Link>
        )}
      </div>
    </div>
  )
}
