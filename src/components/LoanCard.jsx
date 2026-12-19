import { formatDate } from '../domain/dates'
import { getLoanStatus, isAlert } from '../domain/loans'
import LoanStatusBadge from './LoanStatusBadge'

export default function LoanCard({ loan, now = new Date() }) {
  const status = getLoanStatus(loan.returnDate, now)
  const alert = isAlert(status)
  return (
    <article
      data-status={status}
      aria-label={`Préstamo de ${loan.book.title} a ${loan.user.name}`}
      className={`rounded-lg border p-4 shadow-sm lg:grid lg:grid-cols-[2fr_2fr_1fr_1fr_1fr_1.5fr] lg:items-center lg:gap-4 ${
        alert ? 'border-l-4 border-red-600 bg-red-50' : 'border-ocre-tierra/50 bg-white/70'
      }`}
    >
      <div>
        <h2 className="font-bold text-espresso">{loan.book.title}</h2>
        <p className="text-sm text-cafe">{loan.book.author}</p>
        <p className="text-xs text-cafe/80">ISBN {loan.book.isbn}</p>
      </div>
      <p className="mt-2 lg:mt-0">
        <span className="text-xs text-cafe lg:hidden">Usuario: </span>
        <span className="font-medium">{loan.user.name}</span>
      </p>
      <p className="text-sm">
        <span className="text-cafe">Prestado: </span>
        {formatDate(loan.loanDate)}
      </p>
      <p className="text-sm">
        <span className="text-cafe">Días solicitados: </span>
        {loan.daysRequested}
      </p>
      <p className={`text-sm ${alert ? 'font-semibold text-red-800' : ''}`}>
        <span className={alert ? '' : 'text-cafe'}>Devolución: </span>
        {formatDate(loan.returnDate)}
      </p>
      <div className="mt-2 lg:mt-0">
        <LoanStatusBadge returnDate={loan.returnDate} now={now} />
      </div>
    </article>
  )
}
