/** rootValue del esquema ejecutable: resuelve las consultas sobre la base simulada. */
export function createRootValue(db) {
  return {
    loans: () => db.loans,
    users: () => db.users,
  }
}
