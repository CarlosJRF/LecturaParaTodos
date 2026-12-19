import { gqlRequest } from './graphqlClient'

export const GET_LOANS = `query GetLoans {
  loans {
    id loanDate daysRequested returnDate
    user { id name }
    book { isbn title author }
  }
}`

export const GET_USERS = `query GetUsers {
  users {
    id name
    loans { id loanDate daysRequested returnDate book { isbn title author } }
  }
}`

export async function getLoans() {
  const data = await gqlRequest(GET_LOANS, {}, 'GetLoans')
  return data.loans
}

export async function getUsers() {
  const data = await gqlRequest(GET_USERS, {}, 'GetUsers')
  return data.users
}
