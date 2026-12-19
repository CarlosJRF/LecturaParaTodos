export default function EmptyState({ message, children }) {
  return (
    <div role="status" className="rounded-lg border border-dashed border-ocre-tierra bg-tostado/20 px-4 py-10 text-center text-cafe">
      <p>{message}</p>
      {children && <div className="mt-4">{children}</div>}
    </div>
  )
}
