import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import Loading from './Loading'
import EmptyState from './EmptyState'
import ErrorState from './ErrorState'

const withRouter = (ui) => render(<MemoryRouter>{ui}</MemoryRouter>)

describe('estados de vista', () => {
  it('Loading anuncia la carga', () => {
    render(<Loading />)
    expect(screen.getByRole('status')).toHaveTextContent('Cargando…')
  })

  it('EmptyState muestra el mensaje y acciones opcionales', () => {
    render(
      <EmptyState message="No hay préstamos activos">
        <button type="button">Acción</button>
      </EmptyState>,
    )
    expect(screen.getByRole('status')).toHaveTextContent('No hay préstamos activos')
    expect(screen.getByRole('button', { name: 'Acción' })).toBeInTheDocument()
  })

  it.each([401, 500, 0])('ErrorState %s ofrece Reintentar', async (status) => {
    const onRetry = vi.fn()
    withRouter(<ErrorState status={status} onRetry={onRetry} />)
    expect(screen.getByRole('alert')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
    expect(onRetry).toHaveBeenCalledOnce()
  })

  it('ErrorState 401 muestra el mensaje de permiso', () => {
    withRouter(<ErrorState status={401} />)
    expect(screen.getByRole('alert')).toHaveTextContent('No tienes permiso para consultar esta información en este momento.')
  })

  it('ErrorState 400 ofrece volver al catálogo', () => {
    withRouter(<ErrorState status={400} />)
    expect(screen.getByRole('alert')).toHaveTextContent('La solicitud no es válida.')
    expect(screen.getByRole('link', { name: 'Volver al catálogo' })).toHaveAttribute('href', '/')
  })

  it('ErrorState 404 usa el contexto', () => {
    withRouter(<ErrorState status={404} context="book" />)
    expect(screen.getByRole('alert')).toHaveTextContent('No encontramos esta obra.')
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})
