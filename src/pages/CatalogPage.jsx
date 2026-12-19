import { useEffect } from 'react'
import { useSearchParams } from 'react-router'
import { useCatalogStore } from '../stores/catalogStore'
import BookCard from '../components/BookCard'
import GenreFilter from '../components/GenreFilter'
import Loading from '../components/states/Loading'
import EmptyState from '../components/states/EmptyState'
import ErrorState from '../components/states/ErrorState'

export default function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const genre = searchParams.get('genero') ?? ''

  const status = useCatalogStore((s) => s.status)
  const books = useCatalogStore((s) => s.books)
  const total = useCatalogStore((s) => s.total)
  const error = useCatalogStore((s) => s.error)
  const genres = useCatalogStore((s) => s.genres)
  const fetchBooks = useCatalogStore((s) => s.fetchBooks)
  const fetchGenres = useCatalogStore((s) => s.fetchGenres)

  useEffect(() => {
    fetchGenres()
  }, [fetchGenres])

  useEffect(() => {
    fetchBooks({ genre })
  }, [fetchBooks, genre])

  const selectGenre = (value) => setSearchParams(value ? { genero: value } : {})

  return (
    <section>
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-espresso sm:text-3xl">Catálogo de obras</h1>
          <p className="text-cafe">Obras de la literatura universal y su disponibilidad.</p>
        </div>
        <GenreFilter genres={genres} value={genre} onChange={selectGenre} shown={books.length} total={total} />
      </div>

      {status === 'error' && <ErrorState status={error.status} onRetry={() => fetchBooks({ genre })} />}
      {(status === 'loading' || status === 'idle') && <Loading />}
      {status === 'success' && books.length === 0 && (
        <EmptyState message={genre ? 'No hay obras para este género' : 'No hay obras para mostrar'}>
          {genre && (
            <button type="button" onClick={() => selectGenre('')} className="rounded-md bg-ocre px-4 py-2 font-medium text-white hover:bg-marron">
              Ver todos los géneros
            </button>
          )}
        </EmptyState>
      )}
      {status === 'success' && books.length > 0 && (
        <ul aria-label="Obras" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
          {books.map((book) => (
            <li key={book.isbn} className="flex">
              <BookCard book={book} />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
