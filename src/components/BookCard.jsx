import { Link } from 'react-router'
import BorrowerList from './BorrowerList'

export default function BookCard({ book }) {
  const soldOut = book.availableCopies === 0
  return (
    <article className="flex flex-col rounded-xl border border-ocre-tierra/60 bg-white/70 p-4 shadow-sm transition-shadow hover:shadow-md">
      <header>
        <p className="text-xs font-semibold uppercase tracking-wide text-ocre">{book.genre}</p>
        <h2 className="mt-1 text-lg font-bold leading-snug text-espresso">{book.title}</h2>
        <p className="text-cafe">{book.author}</p>
      </header>

      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-2 gap-y-0.5 text-sm text-espresso/90">
        <dt className="font-medium">ISBN</dt>
        <dd>{book.isbn}</dd>
        <dt className="font-medium">Año</dt>
        <dd>{book.year}</dd>
        <dt className="font-medium">Edición</dt>
        <dd>{book.edition}</dd>
      </dl>

      <p className="mt-3 text-sm font-semibold text-cafe">
        Prestadas: {book.borrowedCopies} · Disponibles: {book.availableCopies}
      </p>
      {soldOut && (
        <p className="mt-1 inline-block self-start rounded-full bg-marron px-2.5 py-0.5 text-xs font-semibold text-tostado">
          Sin copias disponibles
        </p>
      )}

      <div className="mt-3 flex-1">
        <h3 className="mb-1 text-sm font-semibold text-espresso">Prestado a</h3>
        <BorrowerList borrowers={book.borrowers} />
      </div>

      <Link
        to={`/libros/${book.isbn}`}
        aria-label={`Ver detalle de ${book.title}`}
        className="mt-4 self-start rounded-md bg-cafe px-3 py-1.5 text-sm font-medium text-tostado hover:bg-espresso focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocre"
      >
        Ver detalle
      </Link>
    </article>
  )
}
