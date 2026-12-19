import { formatDate } from '../domain/dates'
import { getLoanStatus, isAlert } from '../domain/loans'
import LoanStatusBadge from './LoanStatusBadge'

/** Usuarios que tienen actualmente una copia prestada de una obra. */
export default function BorrowerList({ borrowers, now = new Date() }) {
  if (borrowers.length === 0) return <p className="text-sm text-cafe/80">Sin préstamos activos</p>
  return (
    <ul aria-label="Usuarios con copia prestada" className="space-y-1.5">
      {borrowers.map((b) => {
        const alert = isAlert(getLoanStatus(b.returnDate, now))
        return (
          <li
            key={b.loanId}
            data-status={getLoanStatus(b.returnDate, now)}
            className={`flex flex-wrap items-center justify-between gap-x-2 gap-y-1 rounded-md px-2 py-1 text-sm ${alert ? 'bg-red-50 text-red-900' : 'bg-tostado/20'}`}
          >
            <span>
              <span className="font-medium">{b.userName}</span> · devuelve {formatDate(b.returnDate)}
            </span>
            <LoanStatusBadge returnDate={b.returnDate} now={now} />
          </li>
        )
      })}
    </ul>
  )
}
