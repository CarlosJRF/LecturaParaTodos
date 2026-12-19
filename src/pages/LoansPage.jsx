import { useEffect } from 'react'
import { useLoansStore } from '../stores/loansStore'
import { getLoanStatus } from '../domain/loans'
import LoanCard from '../components/LoanCard'
import Loading from '../components/states/Loading'
import EmptyState from '../components/states/EmptyState'
import ErrorState from '../components/states/ErrorState'

export default function LoansPage() {
  const status = useLoansStore((s) => s.status)
  const loans = useLoansStore((s) => s.loans)
  const error = useLoansStore((s) => s.error)
  const fetchLoans = useLoansStore((s) => s.fetchLoans)

  useEffect(() => {
    fetchLoans()
  }, [fetchLoans])

  const now = new Date()
  const counts = loans.reduce((acc, l) => {
    const s = getLoanStatus(l.returnDate, now)
    acc[s] += 1
    return acc
  }, { 'al-dia': 0, 'por-vencer': 0, vencido: 0 })

  return (
    <section>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-espresso sm:text-3xl">Préstamos activos</h1>
        <p className="text-cafe">Ordenados por fecha de devolución. En rojo: vencen en 48 horas o menos, o ya vencieron.</p>
      </div>

      {status === 'error' && <ErrorState status={error.status} onRetry={fetchLoans} />}
      {(status === 'loading' || status === 'idle') && <Loading />}
      {status === 'success' && loans.length === 0 && <EmptyState message="No hay préstamos activos" />}
      {status === 'success' && loans.length > 0 && (
        <>
          <p className="mb-4 text-sm font-semibold text-red-800" aria-live="polite">
            {counts['por-vencer']} por vencer · {counts.vencido} vencidos
          </p>
          <ul aria-label="Préstamos" className="grid gap-3 md:grid-cols-2 lg:grid-cols-1">
            {loans.map((loan) => (
              <li key={loan.id}>
                <LoanCard loan={loan} now={now} />
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
