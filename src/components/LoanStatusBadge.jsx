import { STATUS_LABELS, formatRemaining, getLoanStatus, isAlert } from '../domain/loans'

/** Etiqueta del estado de vencimiento. El rojo siempre va acompañado de texto. */
export default function LoanStatusBadge({ returnDate, now = new Date() }) {
  const status = getLoanStatus(returnDate, now)
  const remaining = status === 'por-vencer' ? formatRemaining(returnDate, now) : ''
  const tone = isAlert(status) ? 'bg-red-100 text-red-800 ring-red-600/30' : 'bg-tostado/60 text-espresso ring-ocre-tierra/40'
  return (
    <span data-status={status} className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${tone}`}>
      {isAlert(status) && <span aria-hidden="true">⚠</span>}
      {STATUS_LABELS[status]}
      {remaining && ` · quedan ${remaining}`}
    </span>
  )
}
