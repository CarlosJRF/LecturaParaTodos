import { server } from '../node'
import { graphqlError } from './graphql'

const post = async (body) => {
  const res = await fetch('http://localhost/graphql', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  })
  return { status: res.status, body: await res.json() }
}

const GET_LOANS = `query GetLoans { loans { id loanDate daysRequested returnDate user { id name } book { isbn title author } } }`
const GET_USERS = `query GetUsers { users { id name loans { id returnDate book { title } } } }`

describe('GraphQL mock ejecutable (contracts/schema.graphql)', () => {
  it('GetLoans devuelve 11 préstamos ordenados por fecha de devolución', async () => {
    const { status, body } = await post({ query: GET_LOANS, operationName: 'GetLoans' })
    expect(status).toBe(200)
    const { loans } = body.data
    expect(loans).toHaveLength(11)
    const dates = loans.map((l) => l.returnDate)
    expect(dates).toEqual([...dates].sort())
    expect(loans[0]).toMatchObject({ id: 'L03', user: { name: 'María González' }, book: { title: 'Crimen y castigo' } })
  })

  it('devuelve solo los campos pedidos', async () => {
    const { body } = await post({ query: '{ loans { id } }' })
    expect(Object.keys(body.data.loans[0])).toEqual(['id'])
  })

  it('GetUsers devuelve 6 usuarios ordenados por nombre con sus préstamos', async () => {
    const { body } = await post({ query: GET_USERS, operationName: 'GetUsers' })
    const { users } = body.data
    expect(users.map((u) => u.name)).toEqual([
      'Ana Torres',
      'Diego Castillo',
      'Jorge Ramírez',
      'Luis Fernández',
      'María González',
      'Sofía Herrera',
    ])
    const ana = users[0]
    expect(ana.loans.map((l) => l.book.title)).toEqual(['Cien años de soledad', '1984'])
  })

  it('campo inexistente → 400 BAD_REQUEST', async () => {
    const { status, body } = await post({ query: '{ loans { id precio } }' })
    expect(status).toBe(400)
    expect(body.errors[0].extensions).toEqual({ code: 'BAD_REQUEST', status: 400 })
  })

  it('sintaxis inválida → 400', async () => {
    const { status } = await post({ query: '{ loans { id ' })
    expect(status).toBe(400)
  })

  it('cuerpo sin query → 400', async () => {
    expect((await post({ variables: {} })).status).toBe(400)
    expect((await post('no es json')).status).toBe(400)
  })

  it('no admite mutaciones → 400', async () => {
    const { status } = await post({ query: 'mutation { deleteLoan(id: "L01") }' })
    expect(status).toBe(400)
  })

  it('error de ejecución → 500', async () => {
    const { status, body } = await post({ query: '{ loans { user { loans { id } } } }' })
    expect(status).toBe(500)
    expect(body.errors[0].extensions.code).toBe('INTERNAL_ERROR')
  })

  it.each([
    [401, 'UNAUTHORIZED'],
    [404, 'NOT_FOUND'],
    [500, 'INTERNAL_ERROR'],
  ])('graphqlError fuerza %s solo para la operación indicada', async (status, code) => {
    server.use(graphqlError('GetLoans', status))
    const forced = await post({ query: GET_LOANS, operationName: 'GetLoans' })
    expect(forced.status).toBe(status)
    expect(forced.body.errors[0].extensions).toEqual({ code, status })

    const other = await post({ query: GET_USERS, operationName: 'GetUsers' })
    expect(other.status).toBe(200)
  })
})
