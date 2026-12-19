import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { server } from '../mocks/node'
import { resetStores } from './stores'

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }))

afterEach(() => {
  cleanup()
  server.resetHandlers()
  vi.useRealTimers()
  resetStores()
})

afterAll(() => server.close())
