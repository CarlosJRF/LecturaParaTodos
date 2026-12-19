import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'
import { createAppRouter } from './router'
import './index.css'

// El backend es 100% simulado (MSW + GraphQL ejecutable): se carga en un chunk aparte.
const { startMockWorker } = await import('./mocks/browser')
await startMockWorker()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RouterProvider router={createAppRouter()} />
  </StrictMode>,
)
