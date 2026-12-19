import { http } from 'msw'
import { GraphQLError, buildSchema, execute, parse, validate } from 'graphql'
import schemaSource from '../graphql/schema.graphql?raw'
import { createRootValue } from '../graphql/resolvers'
import { buildDb } from '../db'
import { graphqlErrorResponse } from './errors'

/** Esquema ejecutable construido a partir del contrato (FR-021a). No hay servidor real. */
export const schema = buildSchema(schemaSource)

const badRequest = (errors) =>
  Response.json(
    {
      errors: errors.map((e) => ({ message: e.message, extensions: { code: 'BAD_REQUEST', status: 400 } })),
    },
    { status: 400 },
  )

async function readBody(request) {
  try {
    return await request.json()
  } catch {
    return null
  }
}

export const graphqlHandlers = [
  http.post('*/graphql', async ({ request }) => {
    const body = await readBody(request)
    if (!body || typeof body.query !== 'string' || body.query.trim() === '') {
      return badRequest([new GraphQLError('El cuerpo debe incluir "query"')])
    }

    let document
    try {
      document = parse(body.query)
    } catch (error) {
      return badRequest([error])
    }

    const nonQuery = document.definitions.find((d) => d.kind === 'OperationDefinition' && d.operation !== 'query')
    if (nonQuery) return badRequest([new GraphQLError(`Operación no permitida: ${nonQuery.operation} (solo lectura)`)])

    const validationErrors = validate(schema, document)
    if (validationErrors.length > 0) return badRequest(validationErrors)

    const result = await execute({
      schema,
      document,
      rootValue: createRootValue(buildDb(new Date())),
      variableValues: body.variables ?? undefined,
      operationName: body.operationName ?? undefined,
    })
    if (result.errors?.length) {
      return Response.json(
        {
          data: result.data ?? null,
          errors: result.errors.map((e) => ({ message: e.message, extensions: { code: 'INTERNAL_ERROR', status: 500 } })),
        },
        { status: 500 },
      )
    }
    return Response.json({ data: result.data })
  }),
]

/**
 * Handler que fuerza un error HTTP para una operación GraphQL concreta.
 * Las demás operaciones siguen al handler ejecutable (devolver undefined = siguiente handler).
 */
export function graphqlError(operationName, status) {
  return http.post('*/graphql', async ({ request }) => {
    const body = await readBody(request.clone())
    if (body?.operationName !== operationName) return undefined
    return graphqlErrorResponse(status)
  })
}
