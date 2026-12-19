import { Link } from 'react-router'

export default function NotFoundPage() {
  return (
    <section className="py-12 text-center">
      <h1 className="text-2xl font-bold text-espresso sm:text-3xl">Página no encontrada</h1>
      <p className="mt-2 text-cafe">La dirección que buscas no existe.</p>
      <Link to="/" className="mt-6 inline-block rounded-md bg-cafe px-4 py-2 font-medium text-tostado hover:bg-espresso">
        Volver al catálogo
      </Link>
    </section>
  )
}
