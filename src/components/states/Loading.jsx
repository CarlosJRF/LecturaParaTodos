export default function Loading({ label = 'Cargando…' }) {
  return (
    <div role="status" aria-live="polite" className="flex items-center justify-center gap-3 py-12 text-cafe">
      <span aria-hidden="true" className="size-5 animate-spin rounded-full border-2 border-ocre border-t-transparent" />
      <span>{label}</span>
    </div>
  )
}
