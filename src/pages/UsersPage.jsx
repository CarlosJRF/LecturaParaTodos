import { useEffect } from 'react'
import { useUsersStore } from '../stores/usersStore'
import { formatDate } from '../domain/dates'
import { getLoanStatus, isAlert } from '../domain/loans'
import LoanStatusBadge from '../components/LoanStatusBadge'
import Loading from '../components/states/Loading'
import EmptyState from '../components/states/EmptyState'
import ErrorState from '../components/states/ErrorState'

export default function UsersPage() {
  const status = useUsersStore((s) => s.status)
  const users = useUsersStore((s) => s.users)
  const error = useUsersStore((s) => s.error)
  const fetchUsers = useUsersStore((s) => s.fetchUsers)

  useEffect(() => {
    fetchUsers()
  }, [fetchUsers])

  const now = new Date()

  return (
    <section>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-espresso sm:text-3xl">Usuarios con préstamos</h1>
        <p className="text-cafe">Cada usuario con los libros que tiene en préstamo.</p>
      </div>

      {status === 'error' && <ErrorState status={error.status} onRetry={fetchUsers} />}
      {(status === 'loading' || status === 'idle') && <Loading />}
      {status === 'success' && users.length === 0 && <EmptyState message="No hay préstamos activos" />}
      {status === 'success' && users.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {users.map((user) => (
            <section key={user.id} aria-labelledby={`user-${user.id}`} className="rounded-xl border border-ocre-tierra/60 bg-white/70 p-4 shadow-sm">
              <h2 id={`user-${user.id}`} className="text-lg font-bold text-espresso">
                {user.name}
              </h2>
              <p className="text-sm text-cafe">
                {user.loans.length} {user.loans.length === 1 ? 'libro prestado' : 'libros prestados'}
              </p>
              <ul className="mt-3 space-y-2">
                {user.loans.map((loan) => {
                  const alert = isAlert(getLoanStatus(loan.returnDate, now))
                  return (
                    <li
                      key={loan.id}
                      data-status={getLoanStatus(loan.returnDate, now)}
                      className={`rounded-md p-3 text-sm ${alert ? 'border-l-4 border-red-600 bg-red-50' : 'bg-tostado/20'}`}
                    >
                      <p className="font-semibold text-espresso">{loan.book.title}</p>
                      <p className="text-cafe">
                        {loan.book.author} · ISBN {loan.book.isbn}
                      </p>
                      <p>
                        Prestado: {formatDate(loan.loanDate)} · Días solicitados: {loan.daysRequested} · Devolución: {formatDate(loan.returnDate)}
                      </p>
                      <div className="mt-1">
                        <LoanStatusBadge returnDate={loan.returnDate} now={now} />
                      </div>
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </section>
  )
}
