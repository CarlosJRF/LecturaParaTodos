import { useEffect } from 'react'
import { Link, useParams } from 'react-router'
import { useBookDetailStore } from '../stores/bookDetailStore'
import BorrowerList from '../components/BorrowerList'
import Loading from '../components/states/Loading'
import ErrorState from '../components/states/ErrorState'

export default function BookDetailPage() {
  const { isbn } = useParams()
  const status = useBookDetailStore((s) => s.status)
  const book = useBookDetailStore((s) => s.book)
  const error = useBookDetailStore((s) => s.error)
  const fetchBook = useBookDetailStore((s) => s.fetchBook)

  useEffect(() => {
    fetchBook(isbn)
  }, [fetchBook, isbn])

  return (
    <section>
      <Link to="/" className="mb-4 inline-block text-sm font-medium text-cafe hover:text-ocre">
        ← Volver al catálogo
      </Link>

      {status === 'error' && <ErrorState status={error.status} context="book" onRetry={() => fetchBook(isbn)} />}
      {(status === 'loading' || status === 'idle') && <Loading />}
      {status === 'success' && (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <p className="text-sm font-semibold uppercase tracking-wide text-ocre">{book.genre}</p>
            <h1 className="text-2xl font-bold text-espresso sm:text-3xl">{book.title}</h1>
            <p className="text-lg text-cafe">{book.author}</p>
            <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-espresso">
              <dt className="font-semibold">ISBN</dt>
              <dd>{book.isbn}</dd>
              <dt className="font-semibold">Año de publicación</dt>
              <dd>{book.year}</dd>
              <dt className="font-semibold">Edición</dt>
              <dd>{book.edition}</dd>
              <dt className="font-semibold">Género literario</dt>
              <dd>{book.genre}</dd>
              <dt className="font-semibold">Copias</dt>
              <dd>
                Prestadas: {book.borrowedCopies} · Disponibles: {book.availableCopies} · Total: {book.totalCopies}
              </dd>
            </dl>
          </div>
          <aside className="rounded-xl border border-ocre-tierra/60 bg-white/70 p-4">
            <h2 className="mb-2 font-bold text-espresso">Préstamos activos</h2>
            <BorrowerList borrowers={book.borrowers} />
          </aside>
        </div>
      )}
    </section>
  )
}
