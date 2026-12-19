# Research: Catálogo y Seguimiento de Préstamos de Libros

**Feature**: `001-book-loan-catalog` | **Date**: 2026-12-18

Versiones consultadas en npm el 2026-12-18 (se fija la versión mayor; la menor se resuelve al
instalar). Antes de escribir código que dependa de una API concreta de una librería, se
verifica contra la documentación de esa versión mayor.

## R1. Herramienta de build y lenguaje

- **Decision**: Vite 8 + React 19 en JavaScript (JSX), Node.js 22 LTS. `.npmrc` con
  `legacy-peer-deps=true`: `@cypress/code-coverage` (Babel 7) y `@vitejs/plugin-react` (peer
  opcional Babel 8) chocan en peers opcionales; no afecta al runtime.
- **Rationale**: La constitución exige JavaScript (no TypeScript). Vite comparte configuración
  con Vitest (mismo pipeline de transformación y alias), y su `base` permite publicar bajo
  `/LecturaParaTodos/` en GitHub Pages.
- **Alternatives considered**: Create React App (abandonado); Next.js (SSR innecesario para
  una SPA de solo lectura y complica el despliegue estático).

## R2. Estilos y responsividad

- **Decision**: Tailwind CSS 4 con `@tailwindcss/vite`; paleta en `@theme` de `src/index.css`;
  cortes por defecto `sm` 640, `md` 768, `lg` 1024, `xl` 1280, `2xl` 1536 px; base móvil
  desde 320 px. Grid de tarjetas: 1 → 2 (`sm`) → 3 (`lg`) → 4 (`xl`) → 5 (`2xl`) columnas.
- **Rationale**: Tailwind 4 se configura en CSS (`@theme`), exactamente el formato de la paleta
  entregada. Los 5 cortes por defecto coinciden con el requisito de "5 cortes".
- **Alerta roja**: utilidades `red-*` de Tailwind (excepción permitida por el principio V),
  siempre junto a una etiqueta de texto ("Por vencer"/"Vencido").
- **Alternatives considered**: `tailwind.config.js` (formato v3, obsoleto en v4); CSS Modules
  (no cumple el requisito de usar Tailwind).

## R3. Enrutamiento

- **Decision**: React Router 8 (paquete `react-router`) en modo datos con
  `createBrowserRouter`, `basename = import.meta.env.BASE_URL`, rutas anidadas bajo un
  `Layout` con `<Outlet>`, y ruta comodín `*` para "Página no encontrada".
- **Filtro de género en URL**: `useSearchParams` con el parámetro `genero` (fuente de verdad
  del filtro, FR-010). No se duplica en Zustand.
- **GitHub Pages + SPA**: en el build se copia `dist/index.html` a `dist/404.html`, de modo que
  las rutas profundas (`/LecturaParaTodos/prestamos`) se resuelven al recargar.
- **Alternatives considered**: `HashRouter` (URLs con `#`, peor para compartir enlaces);
  TanStack Router (no es el exigido).

## R4. Estado global

- **Decision**: Zustand 5 con un store por dominio: `catalogStore` (lista de obras y géneros),
  `bookDetailStore` (obra seleccionada), `loansStore` (préstamos), `usersStore` (usuarios con
  préstamos). Cada store expone `status` (`idle|loading|success|error`), `data`, `error` y
  una acción `fetch…`. Los componentes leen con selectores.
- **Rationale**: Stores pequeños y aislados son fáciles de testear al ≥ 90% (principio VI);
  separar el estado de petición por vista evita que un error en préstamos rompa el catálogo.
- **Reset en tests**: cada store exporta su estado inicial para reiniciarlo en `beforeEach`.
- **Alternatives considered**: un único store global (acopla vistas); Redux Toolkit (más
  ceremonia, no exigido); React Query (no exigido y solaparía con Zustand).

## R5. Backend mock y protocolos

- **Decision**: MSW 3 como único backend mock, con handlers REST (`http`) y GraphQL
  (`graphql`). En el navegador se usa `setupWorker` (también en el despliegue público, porque
  la demo no tiene backend real); en Vitest se usa `setupServer` (Node).
- **Reparto por protocolo**:
  - **REST**: catálogo (`GET /api/books`, con filtro `genre` y `limit`), detalle
    (`GET /api/books/:isbn`) y géneros (`GET /api/genres`).
  - **GraphQL** (`POST /graphql`): `loans` (vista de préstamos) y `users` (vista de usuarios).
- **Rationale**: Un mock a nivel de red sirve igual al navegador, a Vitest y a Cypress, sin
  ramas condicionales en el código de la app (principio II). El reparto da a cada protocolo
  vistas completas y casos de error propios.
- **Service worker bajo subruta**: `worker.start({ serviceWorker: { url:
  \`${BASE_URL}mockServiceWorker.js\` } })`, con `mockServiceWorker.js` en `public/`.
- **GraphQL ejecutable dentro del mock** (clarificación 2026-12-19): el handler MSW de
  `POST /graphql` construye un esquema ejecutable con `buildSchema` del paquete `graphql`
  a partir de `src/mocks/graphql/schema.graphql` (importado como texto con `?raw` de Vite; un
  test unitario verifica que su `printSchema` coincide con `contracts/schema.graphql`, para que
  contrato y mock no diverjan), y resuelve cada petición con `graphql({ schema,
  source, rootValue, variableValues })` sobre los datos de `src/mocks/db.js`. Resultado:
  solo se devuelven los campos pedidos, y una consulta inválida (sintaxis, campo inexistente,
  operación sin `query`) se responde con **400** y el arreglo `errors`. Sigue sin haber
  servidor: todo ocurre dentro del service worker (navegador) o de `setupServer` (Node).
  Se usa un único handler `http.post('*/graphql')` (MSW 3 ya no ofrece `graphql.query()`
  global, solo `graphql.link(url)`); el parseo y la validación los hace el paquete `graphql`.
  `graphql` ya es dependencia de MSW; se declara explícitamente en `package.json`.
- **Alternativas descartadas (clarificación)**: respuesta fija por operación (el esquema
  quedaría como documentación no verificada); respuesta fija + test de validación aparte
  (dos fuentes de verdad).
- **Cliente GraphQL**: `fetch` nativo con `POST { query, variables }`; sin Apollo/urql
  (principio VII: sin dependencias injustificadas).
- **Alternatives considered**: json-server (solo REST); Mirage JS (mantenimiento bajo);
  Apollo Client + SchemaLink (dependencia pesada solo para mock).

## R6. Simulación de errores 400, 401, 404 y 500

- **Decision**:
  - **400 GraphQL**: natural, cualquier consulta que no valide contra el esquema.
  - **400**: natural, `GET /api/books?limit=abc` o `limit` fuera de 1–10; `GET /api/books/xyz`
    con ISBN mal formado.
  - **404**: natural, `GET /api/books/:isbn` con ISBN bien formado pero inexistente.
  - **401 y 500** (y cualquier código en cualquier endpoint): sobrescritura de handlers en
    tiempo de ejecución con `server.use(...)` (Vitest) y `worker.use(...)` (Cypress).
- **Cypress y MSW**: el service worker atiende las peticiones antes de que lleguen a la red,
  por lo que `cy.intercept` no las ve. Cuando `window.Cypress` existe, `src/mocks/browser.js`
  expone `window.__msw = { worker, http, HttpResponse, restError, graphqlError }` y los
  comandos `cy.mockRestError` / `cy.mockGraphqlError` llaman a `worker.use(...)`.
- **GraphQL**: errores devueltos como `HttpResponse.json({ errors: [{ message, extensions:
  { code, status } }] }, { status })`; el cliente normaliza ambos casos (HTTP no-OK y arreglo
  `errors`) a `ApiError(status)`.
- **Alternatives considered**: parámetro de URL `?simular=500` en la app (contamina el código
  de producción); `cy.intercept` con MSW desactivado (las E2E dejarían de ejercitar el mock).

## R7. Fechas y alerta de 48 horas

- **Decision**: funciones puras en `src/domain/loans.js` que reciben `now` como parámetro:
  - `computeReturnDate(loanDate, daysRequested)` → `YYYY-MM-DD` (suma de días de calendario).
  - `getDueMoment(returnDate)` → fin del día local (23:59:59.999).
  - `getLoanStatus(returnDate, now)` → `vencido` si `now > dueMoment`; `por-vencer` si
    `dueMoment − now ≤ 48 h`; si no, `al-dia`.
  - `formatRemaining(returnDate, now)` → "1 día y 5 horas", "7 horas", "menos de 1 hora".
- **Transporte**: fechas como cadenas `YYYY-MM-DD` (sin hora) para evitar desfases de zona
  horaria; se parsean como fecha local, nunca con `new Date('YYYY-MM-DD')` (que es UTC).
- **Datos relativos**: el mock genera las fechas de préstamo restando días a "hoy" al
  atender la petición (FR-020).
- **Tests**: `vi.useFakeTimers()` + `vi.setSystemTime()` en Vitest; `cy.clock()` en Cypress
  para el borde exacto de 48 h.
- **Alternatives considered**: date-fns/dayjs (útiles, pero las operaciones necesarias son
  pocas; se evita dependencia, principio VII). Si el manejo de fechas crece, se reevalúa.

## R8. Pruebas unitarias y cobertura

- **Decision**: Vitest 5 + jsdom + React Testing Library 16 + `@testing-library/user-event` +
  `@testing-library/jest-dom`; cobertura con `@vitest/coverage-v8`, reporters `text`,
  `json-summary`, `lcov`; `thresholds` globales de 90 en `statements`, `branches`,
  `functions` y `lines`.
- **Exclusiones de cobertura** (justificadas): `src/main.jsx` (bootstrap), `src/mocks/browser.js`
  (solo navegador), archivos de test y configuración. Los handlers y datos del mock **sí**
  se cubren: son parte del contrato.
- **Setup**: `src/test/setup.js` arranca `setupServer` de MSW (`onUnhandledRequest: 'error'`),
  resetea handlers y stores tras cada test.
- **Alternatives considered**: Jest (configuración duplicada con Vite); coverage-istanbul en
  Vitest (v8 es más rápido y suficiente).

## R9. Pruebas E2E y su cobertura

- **Decision**: Cypress 16 contra `vite preview` del build instrumentado; instrumentación con
  `vite-plugin-istanbul` (activa solo con `VITE_COVERAGE=true`) y `@cypress/code-coverage`;
  umbral con `nyc check-coverage --lines 51 --statements 51` (estrictamente > 50%).
- **Rationale**: El build de producción no se instrumenta; el build E2E es idéntico salvo la
  instrumentación.
- **Alternatives considered**: Playwright (no exigido); medir cobertura de rutas/vistas en
  lugar de código (no es una métrica objetiva).

## R10. Lint

- **Decision**: ESLint 10 (flat config) con `@eslint/js`, `eslint-plugin-react-hooks`,
  `eslint-plugin-react-refresh` y `eslint-plugin-cypress` para `cypress/`.
- **Rationale**: El pipeline de la constitución incluye lint antes de las pruebas.

## R11. CI/CD y quality gates

- **Decision**: un workflow `.github/workflows/ci.yml` en GitHub Actions:
  1. `unit` — `npm ci`, `npm run lint`, `npm run test:coverage` (Vitest falla bajo 90%) y un
     paso explícito que lee `coverage/coverage-summary.json` y falla si cualquier métrica es
     < 90 (gate visible en el log y en el resumen del job).
  2. `e2e` (`needs: unit`) — build instrumentado, `cypress run` y `nyc check-coverage`.
  3. `build` (`needs: [unit, e2e]`) — build de producción con `base=/LecturaParaTodos/`,
     copia `404.html`, `actions/upload-pages-artifact`.
  4. `deploy` (`needs: build`, solo `push` a `main`) — `actions/deploy-pages` a GitHub Pages.
- **Rationale**: `needs` hace que el despliegue sea imposible si falla el gate unitario
  (constitución, "Quality gate bloqueante"). Los PR ejecutan `unit` y `e2e` sin desplegar.
- **Requisito manual**: en GitHub, Settings → Pages → Source = "GitHub Actions". La rama por
  defecto debe llamarse `main` (localmente hoy es `master`: `git branch -M main`).
- **Alternatives considered**: Netlify/Vercel (fuera del repositorio exigido); workflows
  separados (más difícil encadenar el gate).
