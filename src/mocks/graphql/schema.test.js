import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { buildSchema, printSchema } from 'graphql'

const read = (path) => readFileSync(resolve(process.cwd(), path), 'utf8')

describe('esquema GraphQL del mock', () => {
  const mockSdl = read('src/mocks/graphql/schema.graphql')
  const contractSdl = read('specs/001-book-loan-catalog/contracts/schema.graphql')

  it('coincide con el contrato publicado', () => {
    expect(printSchema(buildSchema(mockSdl))).toBe(printSchema(buildSchema(contractSdl)))
  })

  it('no expone mutaciones (solo lectura)', () => {
    expect(buildSchema(mockSdl).getMutationType()).toBeUndefined()
  })
})
