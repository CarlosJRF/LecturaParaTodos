import { NavLink } from 'react-router'

const LINKS = [
  { to: '/', label: 'Catálogo', end: true },
  { to: '/prestamos', label: 'Préstamos' },
  { to: '/usuarios', label: 'Usuarios' },
]

const linkClass = ({ isActive }) =>
  [
    'block rounded-md px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-miel',
    isActive ? 'bg-ocre text-white' : 'text-tostado hover:bg-cafe hover:text-white',
  ].join(' ')

export default function NavBar() {
  return (
    <nav aria-label="Principal">
      <ul className="flex flex-col gap-1 sm:flex-row md:gap-2">
        {LINKS.map(({ to, label, end }) => (
          <li key={to}>
            <NavLink to={to} end={end} className={linkClass}>
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
