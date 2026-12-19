export default function GenreFilter({ genres, value, onChange, shown, total }) {
  const known = genres.some((g) => g.name === value)
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
      <label htmlFor="genre-filter" className="text-sm font-semibold text-espresso">
        Género literario
      </label>
      <select
        id="genre-filter"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-md border border-ocre-tierra bg-white px-3 py-2 text-espresso focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocre sm:w-auto"
      >
        <option value="">Todos los géneros</option>
        {genres.map((g) => (
          <option key={g.name} value={g.name}>
            {g.name} ({g.count})
          </option>
        ))}
        {value && !known && <option value={value}>{value}</option>}
      </select>
      {total > shown && (
        <p className="text-sm text-cafe">
          Mostrando {shown} de {total} obras
        </p>
      )}
    </div>
  )
}
