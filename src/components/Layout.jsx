import { Link, Outlet } from 'react-router'
import NavBar from './NavBar'

export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="bg-espresso text-tostado shadow-md">
        <div className="mx-auto flex max-w-screen-2xl flex-col gap-3 px-4 py-4 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <Link to="/" className="text-xl font-bold tracking-tight text-miel sm:text-2xl">
            📚 LecturaParaTodos
          </Link>
          <NavBar />
        </div>
      </header>
      <main className="mx-auto w-full max-w-screen-2xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
        <Outlet />
      </main>
      <footer className="bg-cafe py-3 text-center text-xs text-tostado">
        Demo de solo lectura · datos simulados
      </footer>
    </div>
  )
}
