---

description: "Task list for 001-book-loan-catalog"
---

# Tasks: Catálogo y Seguimiento de Préstamos de Libros

**Input**: Design documents from `/specs/001-book-loan-catalog/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: OBLIGATORIOS. La constitución (principio III) exige cobertura unitaria ≥ 90% con
Vitest + React Testing Library y cobertura E2E > 50% con Cypress, y el principio IV exige
probar 400/401/404/500 y los casos límite. En cada historia, los tests se escriben primero y
deben fallar antes de implementar.

**Organization**: Tareas agrupadas por historia de usuario (US1–US5 de spec.md).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Paralelizable (archivos distintos, sin dependencias pendientes)
- **[Story]**: Historia a la que pertenece (US1…US5)
- Rutas relativas a la raíz del repositorio. Tests unitarios junto al archivo (`*.test.js(x)`).

## Convenciones para todas las tareas

- JavaScript + JSX (sin TypeScript). Textos de UI en español. Fechas en UI `dd/mm/aaaa`.
- Componentes nunca llaman a `fetch`: usan stores → services.
- Tests con `getByRole`/`getByText`/`getByLabelText`; `data-testid` solo si no hay alternativa.
- Colores: solo clases de la paleta (`tostado`, `miel`, `ocre`, `ocre-tierra`, `cafe`, `marron`,
  `espresso`) y `red-*` exclusivamente para la alerta de vencimiento.
- Antes de usar una API concreta de React Router 8, MSW 3, Vitest 5, Cypress 16 o Tailwind 4,
  verificarla en la documentación de esa versión mayor (research.md).

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Inicializar el proyecto y las herramientas.

- [X] T001 Crear `package.json` (`"type": "module"`, `"engines": { "node": ">=22" }`) con dependencias `react@19`, `react-dom@19`, `react-router@8`, `zustand@5`, `graphql@16`, y devDependencies `vite@8`, `@vitejs/plugin-react`, `tailwindcss@4`, `@tailwindcss/vite`, `msw@3`, `vitest@5`, `@vitest/coverage-v8`, `jsdom`, `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`, `cypress@16`, `@cypress/code-coverage`, `vite-plugin-istanbul`, `nyc`, `start-server-and-test`, `eslint@10`, `@eslint/js`, `globals`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, `eslint-plugin-cypress`; scripts: `dev` (`vite`), `build` (`vite build && cp dist/index.html dist/404.html`), `preview` (`vite preview --port 4173`), `lint` (`eslint .`), `test` (`vitest run`), `test:watch` (`vitest`), `test:coverage` (`vitest run --coverage`), `build:e2e` (`VITE_COVERAGE=true vite build`), `e2e` (`npm run build:e2e && start-server-and-test preview http://localhost:4173 cy:run && npm run e2e:coverage`), `cy:run` (`cypress run`), `e2e:open` (`start-server-and-test dev http://localhost:5173 'cypress open'`), `e2e:coverage` (`nyc report --reporter=text-summary --reporter=json-summary && nyc check-coverage`); ejecutar `npm install` para generar `package-lock.json`
- [X] T002 Crear `vite.config.js` con plugins `@vitejs/plugin-react`, `@tailwindcss/vite` y `vite-plugin-istanbul` (solo si `process.env.VITE_COVERAGE === 'true'`, `include: 'src/*'`, `exclude: ['node_modules','src/**/*.test.*','src/test/*']`, `requireEnv: false`); `base: process.env.VITE_BASE ?? '/'` (en CI será `/LecturaParaTodos/`)
- [X] T003 [P] Crear `index.html` (`lang="es"`, `<meta name="viewport" content="width=device-width, initial-scale=1">`, título "LecturaParaTodos", `<div id="root">`, script `/src/main.jsx`) y `src/index.css` con `@import "tailwindcss";` y el bloque `@theme` exacto de la constitución (`--color-tostado: #D2B48C; --color-miel: #D29340; --color-ocre: #CC7722; --color-ocre-tierra: #B9935A; --color-cafe: #6F4E37; --color-marron: #7B3F00; --color-espresso: #5C4033;`)
- [X] T004 [P] Crear `eslint.config.js` (flat config): `@eslint/js` recommended, `react-hooks`, `react-refresh` para `src/**/*.{js,jsx}` con `globals.browser`; `globals.node` para archivos de configuración; `eslint-plugin-cypress` recommended para `cypress/**`; ignorar `dist/`, `coverage/`, `.nyc_output/`, `public/mockServiceWorker.js`
- [X] T005 [P] Crear `vitest.config.js` (usa `mergeConfig` con `vite.config.js`): `environment: 'jsdom'`, `globals: true`, `setupFiles: ['src/test/setup.js']`, `include: ['src/**/*.test.{js,jsx}']`, `coverage: { provider: 'v8', reporter: ['text','json-summary','lcov'], include: ['src/**/*.{js,jsx}'], exclude: ['src/main.jsx','src/mocks/browser.js','src/test/**','src/**/*.test.*'], thresholds: { statements: 90, branches: 90, functions: 90, lines: 90 } }`
- [X] T006 [P] Crear `cypress.config.js` (`e2e.baseUrl: 'http://localhost:4173'`, `setupNodeEvents` registra `@cypress/code-coverage/task`, `video: false`), `cypress/support/e2e.js` (importa `@cypress/code-coverage/support` y `./commands`) y `.nycrc.json` (`{ "all": true, "include": ["src/**/*.{js,jsx}"], "exclude": ["src/**/*.test.*","src/test/**","src/mocks/browser.js"], "check-coverage": true, "lines": 51, "statements": 51 }`)
- [X] T007 [P] Ejecutar `npx msw init public/ --save` (genera `public/mockServiceWorker.js`) y crear `.gitignore` con `node_modules/`, `dist/`, `coverage/`, `.nyc_output/`, `cypress/screenshots/`, `cypress/videos/`

**Checkpoint**: `npm run dev` sirve una página vacía con Tailwind activo; `npm run lint` pasa.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Dominio puro, mock REST + GraphQL, clientes, estados de UI, layout y router.

**⚠️ CRITICAL**: Ninguna historia puede empezar hasta completar esta fase.

### Dominio (funciones puras, `src/domain/`)

- [X] T008 [P] Tests de `src/domain/dates.test.js`: `parseLocalDate('2026-12-17')` devuelve fecha local (getDate()=17, sin desfase UTC), `toISODate(date)` → `YYYY-MM-DD`, `addDays('2026-12-10', 7)` → `'2026-12-17'` (incluye cruce de mes y año: `'2026-12-30'+3` → `'2027-01-02'`), `formatDate('2026-12-17')` → `'17/12/2026'`, `todayISO(now)`
- [X] T009 [P] Implementar `src/domain/dates.js` (`parseLocalDate`, `toISODate`, `addDays`, `formatDate`, `todayISO(now = new Date())`); prohibido `new Date('YYYY-MM-DD')`
- [X] T010 [P] Tests de `src/domain/loans.test.js` con `vi.setSystemTime`: `computeReturnDate('2026-12-10', 7)` → `'2026-12-17'`; `getDueMoment(returnDate)` = 23:59:59.999 local; `getLoanStatus(returnDate, now)` → `'vencido'` si `now > due`, `'por-vencer'` si `0 ≤ due − now ≤ 48 h` (borde exacto 48 h → `'por-vencer'`; 48 h + 1 min → `'al-dia'`; due + 1 ms → `'vencido'`), `'al-dia'` en otro caso; `formatRemaining` → `'1 día y 5 horas'`, `'2 días'`, `'7 horas'`, `'menos de 1 hora'`; `isAlert(status)` true para `por-vencer` y `vencido`; `sortByReturnDate(loans)` ascendente
- [X] T011 [P] Implementar `src/domain/loans.js` (`computeReturnDate`, `getDueMoment`, `getLoanStatus`, `formatRemaining`, `isAlert`, `sortByReturnDate`, constante `ALERT_WINDOW_MS = 48 * 60 * 60 * 1000`, mapa `STATUS_LABELS = { 'al-dia': 'Al día', 'por-vencer': 'Por vencer', vencido: 'Vencido' }`)
- [X] T012 [P] Tests de `src/domain/books.test.js`: `computeAvailability(totalCopies, activeLoans)` → `{ borrowedCopies, availableCopies }` con invariante `borrowed + available = total` y `available ≥ 0`; `sortByTitle` con `localeCompare('es')`; `filterByGenre(books, genre, limit)` → `{ items (máx. limit), total }`; `deriveGenres(books)` → `[{ name, count }]` sin repetidos, ordenado; `isValidIsbn` acepta `978-84-204-7183-9` y rechaza `abc` y `978-84-204` (regex `^97[89]-\d{1,5}-\d{1,7}-\d{1,7}-\d$` y 13 dígitos en total)
- [X] T013 [P] Implementar `src/domain/books.js` (`computeAvailability`, `sortByTitle`, `filterByGenre`, `deriveGenres`, `isValidIsbn`, `MAX_PER_GENRE = 10`)
- [X] T014 [P] Tests de `src/domain/errors.test.js`: `ApiError` (extiende `Error`, propiedades `status`, `code`); `getErrorMessage(status, context)` → 400 "La solicitud no es válida.", 401 "No tienes permiso para consultar esta información en este momento.", 404 con `context: 'book'` "No encontramos esta obra." y por defecto "No encontramos la información solicitada.", 500/otros/sin status "Ocurrió un error en el servicio, inténtalo más tarde."; `getErrorAction(status)` → `'retry'` para 401, 500 y otros; `'home'` para 400 y 404
- [X] T015 [P] Implementar `src/domain/errors.js` (`ApiError`, `getErrorMessage`, `getErrorAction`)

### Mock: datos y base derivada (`src/mocks/`)

- [X] T016 [P] Crear `src/mocks/data/books.js` con las 10 obras exactas de la tabla "Catálogo semilla" de spec.md (`isbn`, `title`, `author`, `year`, `edition`, `genre`) más `totalCopies` de data-model.md (4, 3, 5, 2, 3, 3, 2, 4, 2, 3 en el orden de la tabla)
- [X] T017 [P] Crear `src/mocks/data/users.js` (`u01` Ana Torres, `u02` Luis Fernández, `u03` María González, `u04` Jorge Ramírez, `u05` Sofía Herrera, `u06` Diego Castillo) y `src/mocks/data/loans.js` con los 11 préstamos L01–L11 de data-model.md como `{ id, userId, isbn, daysAgo, daysRequested }`
- [X] T018 Tests de `src/mocks/db.test.js` con reloj fijo: `buildDb(now)` resuelve `loanDate = hoy − daysAgo` y `returnDate` con `computeReturnDate`; por libro `borrowedCopies + availableCopies = totalCopies` y `borrowers.length = borrowedCopies`; El Principito tiene 0 disponibles; hay exactamente 3 `por-vencer`, 2 `vencido`, 6 `al-dia` según `getLoanStatus`; todo `userId`/`isbn` referenciado existe
- [X] T019 Implementar `src/mocks/db.js`: `buildDb(now = new Date())` → `{ books (con totalCopies, borrowedCopies, availableCopies, borrowers[{loanId,userId,userName,loanDate,daysRequested,returnDate}]), users, loans (con loanDate, returnDate, user, book), genres }` usando `src/domain/*` (depende de T009, T011, T013, T016, T017)

### Mock REST (`contracts/rest-api.md`)

- [X] T020 Crear `src/test/setup.js` (importa `@testing-library/jest-dom/vitest`; `beforeAll(server.listen({ onUnhandledRequest: 'error' }))`, `afterEach(server.resetHandlers(); cleanup(); vi.useRealTimers())`, `afterAll(server.close())`) y `src/mocks/node.js` (`setupServer(...handlers)`) y `src/mocks/handlers/index.js` (exporta `handlers = [...restHandlers, ...graphqlHandlers]`, inicialmente arrays vacíos importados de los módulos de T022/T026)
- [X] T021 [P] Tests de contrato `src/mocks/handlers/rest.test.js` (llamando con `fetch` al `server` de Node): `GET /api/books` → 200 con 10 `items` ordenados por título, `total: 10`, `genre: null`; `?genre=Novela (Realismo mágico)` → 2 items; `?genre=Inexistente` → 200 `items: []`, `total: 0`; `?genre=X&limit=abc|0|11` → 400 `{ error: { status: 400, code: 'BAD_REQUEST' } }`; `GET /api/books/978-84-204-7183-9` → 200 con `borrowers`; `/api/books/abc` → 400; `/api/books/978-0-00-000000-0` → 404 `NOT_FOUND`; `GET /api/genres` → 8 géneros ordenados con `count`
- [X] T022 Implementar `src/mocks/handlers/rest.js` con `http.get` de MSW para `*/api/books`, `*/api/books/:isbn` y `*/api/genres` (patrón con comodín para funcionar bajo cualquier `BASE_URL`); construir datos con `buildDb(new Date())` en cada petición; formato de error de `contracts/rest-api.md`; exportar también `restError(path, status)` (helper que devuelve un handler que responde el error con ese status) para tests

### Mock GraphQL ejecutable (`contracts/schema.graphql`, FR-021a)

- [X] T023 [P] Crear `src/mocks/graphql/schema.graphql` con el SDL exacto de `specs/001-book-loan-catalog/contracts/schema.graphql` (tipos `Date`, `Book`, `User`, `Loan`, `Query { loans, users }`)
- [X] T024 [P] Tests `src/mocks/graphql/schema.test.js`: lee ambos archivos con `fs` y comprueba `printSchema(buildSchema(a)) === printSchema(buildSchema(b))` (el mock no diverge del contrato); el esquema no tiene `Mutation`
- [X] T025 Tests de contrato `src/mocks/handlers/graphql.test.js` (POST `/graphql` con `fetch` al `server` de Node): `GetLoans` → 200 con 11 préstamos ordenados por `returnDate` y solo los campos pedidos (una consulta que pide `{ loans { id } }` no recibe `loanDate`); `GetUsers` → 6 usuarios ordenados por nombre, cada uno con sus `loans` ordenados por `returnDate`; consulta con campo inexistente → 400 con `errors[0].extensions.code === 'BAD_REQUEST'`; sintaxis inválida → 400; cuerpo sin `query` → 400
- [X] T026 Implementar `src/mocks/graphql/resolvers.js` (`createRootValue(db)` → `{ loans: () => sortByReturnDate(db.loans), users: () => usuarios con ≥ 1 préstamo ordenados por nombre }`) y `src/mocks/handlers/graphql.js`: importa el SDL con `?raw`, `buildSchema` una vez, handler `http.post('*/graphql')` que lee `{ query, variables, operationName }`, valida con `parse`/`validate` (errores → 400 `{ errors: [{ message, extensions: { code: 'BAD_REQUEST', status: 400 } }] }`) y ejecuta con `graphql({ schema, source, rootValue: createRootValue(buildDb(new Date())), variableValues, operationName })` → 200 `{ data }`; exportar `graphqlError(operationName, status)` que devuelve un handler `graphql.query(operationName, …)` respondiendo `{ errors: [{ message, extensions: { code, status } }] }` con ese HTTP status (401 `UNAUTHORIZED`, 404 `NOT_FOUND`, 500 `INTERNAL_ERROR`)
- [X] T027 Crear `src/mocks/browser.js`: `worker = setupWorker(...handlers)`; `startMockWorker()` llama `worker.start({ serviceWorker: { url: \`${import.meta.env.BASE_URL}mockServiceWorker.js\` }, onUnhandledRequest: 'bypass' })`; si `window.Cypress` existe, asigna `window.__msw = { worker, http, graphql, HttpResponse }`

### Servicios (`src/services/`)

- [X] T028 [P] Tests `src/services/httpClient.test.js` y `src/services/graphqlClient.test.js` (con `server.use`): `getJson(path)` antepone `${BASE_URL}api`, devuelve JSON en 200 y lanza `ApiError` con `status` en 400/401/404/500 y con `status: 0`/500 ante error de red; `gqlRequest(query, variables, operationName)` devuelve `data`, lanza `ApiError(status)` si HTTP no-OK y `ApiError(errors[0].extensions.status ?? 500)` si el cuerpo trae `errors` con 200
- [X] T029 [P] Implementar `src/services/httpClient.js` (`getJson`) y `src/services/graphqlClient.js` (`gqlRequest`, POST a `${BASE_URL}graphql` con `Content-Type: application/json`)
- [X] T030 [P] Tests `src/services/booksApi.test.js` y `src/services/loansApi.test.js`: `getBooks({ genre, limit })` arma query string (omite `genre` vacío), `getBook(isbn)` codifica el ISBN, `getGenres()`; `getLoans()` y `getUsers()` envían las operaciones `GetLoans`/`GetUsers` del contrato y devuelven `data.loans` / `data.users`
- [X] T031 [P] Implementar `src/services/booksApi.js` y `src/services/loansApi.js` (consultas `GetLoans` y `GetUsers` exactamente como en el bloque "Operaciones" de `contracts/schema.graphql`)

### UI base

- [X] T032 [P] Tests `src/components/states/states.test.jsx`: `Loading` (`role="status"`, texto "Cargando…"); `EmptyState` (`role="status"`, mensaje recibido); `ErrorState` (`role="alert"`, mensaje de `getErrorMessage(status, context)`, botón "Reintentar" que llama `onRetry` para 401/500, enlace "Volver al catálogo" a `/` para 400/404)
- [X] T033 [P] Implementar `src/components/states/Loading.jsx`, `src/components/states/EmptyState.jsx`, `src/components/states/ErrorState.jsx` (paleta del proyecto; sin detalles técnicos)
- [X] T034 [P] Crear `src/test/utils.jsx`: `renderRoute(path)` que monta `createMemoryRouter(routes, { initialEntries: [path] })` con `RouterProvider` y devuelve también `user = userEvent.setup()`; `resetStores()` que restablece el estado inicial de todos los stores existentes
- [X] T035 Tests `src/components/Layout.test.jsx` y `src/pages/NotFoundPage.test.jsx`: cabecera con "LecturaParaTodos"; `NavBar` con enlaces "Catálogo" (`/`), "Préstamos" (`/prestamos`), "Usuarios" (`/usuarios`) y `aria-current="page"` en el activo; ruta `/no-existe` muestra "Página no encontrada" y enlace "Volver al catálogo"; la navegación sigue visible
- [X] T036 Implementar `src/components/NavBar.jsx` (`NavLink`; menú apilado en móvil, horizontal desde `md:`), `src/components/Layout.jsx` (cabecera `bg-espresso text-tostado`, `<main>` con contenedor `max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8`, `<Outlet>`), `src/pages/NotFoundPage.jsx`
- [X] T037 Crear `src/router.jsx` exportando `routes` (Layout con hijos: índice → `CatalogPage`, `libros/:isbn` → `BookDetailPage`, `prestamos` → `LoansPage`, `usuarios` → `UsersPage`, `*` → `NotFoundPage`) y `router = createBrowserRouter(routes, { basename: import.meta.env.BASE_URL })`; crear stubs mínimos `src/pages/CatalogPage.jsx`, `src/pages/BookDetailPage.jsx`, `src/pages/LoansPage.jsx`, `src/pages/UsersPage.jsx` (encabezado `h1` con el nombre de la vista) que cada historia reemplaza
- [X] T038 Crear `src/main.jsx`: `await startMockWorker()` y luego `createRoot(document.getElementById('root')).render(<StrictMode><RouterProvider router={router} /></StrictMode>)`; importa `./index.css`
- [X] T039 [P] Crear `cypress/support/commands.js` con `cy.mockRestError(path, status)` y `cy.mockGraphqlError(operationName, status)` que usan `window.__msw` (`worker.use(...)`) tras `cy.window()`; y `cypress/e2e/navigation.cy.js`: visita `/`, navega a Préstamos y Usuarios con la barra, `/no-existe` muestra "Página no encontrada", no hay pantalla de login

**Checkpoint**: `npm test` pasa; `npm run dev` muestra layout, navegación entre stubs y 404.

---

## Phase 3: User Story 1 - Consultar el catálogo de obras (Priority: P1) 🎯 MVP

**Goal**: Panel inicial sin login con 10 tarjetas: título, autor, ISBN, año, edición, género,
copias prestadas/disponibles; "Sin copias disponibles" cuando corresponde.

**Independent Test**: Abrir `/` → 10 tarjetas con todos los datos; El Principito muestra
"Prestadas: 2 · Disponibles: 0" y "Sin copias disponibles".

### Tests for User Story 1 ⚠️

- [X] T040 [P] [US1] Tests `src/stores/catalogStore.test.js`: estado inicial `{ status: 'idle', books: [], total: 0, error: null }`; `fetchBooks()` pasa por `loading` → `success` con 10 libros; con `server.use(restError('/api/books', 500))` → `status: 'error'`, `error.status === 500`
- [X] T041 [P] [US1] Tests `src/components/BookCard.test.jsx`: renderiza `article` con encabezado = título, autor, "ISBN 978-…", año, edición, género, "Prestadas: N · Disponibles: M"; con `availableCopies: 0` muestra "Sin copias disponibles"; enlace "Ver detalle" a `/libros/:isbn`
- [X] T042 [P] [US1] Tests `src/pages/CatalogPage.test.jsx` (vía `renderRoute('/')`): muestra "Cargando…" y luego 10 `article`; 500 → alerta con "Ocurrió un error en el servicio…" y "Reintentar" que, tras `server.resetHandlers()`, carga el catálogo; 401 → mensaje de permiso; respuesta vacía → "No hay obras para mostrar"
- [X] T043 [P] [US1] E2E `cypress/e2e/catalog.cy.js`: visita `/` sin login, 10 tarjetas, datos de "Cien años de soledad" (autor, ISBN, Alfaguara, 2017, género), El Principito "Sin copias disponibles", en viewport 320 px no hay scroll horizontal (`document.documentElement.scrollWidth <= innerWidth`)

### Implementation for User Story 1

- [X] T044 [US1] Implementar `src/stores/catalogStore.js` (Zustand): `{ status, books, total, genre, error, fetchBooks({ genre } = {}) }` usando `getBooks`; exportar `initialCatalogState` y registrarlo en `resetStores()` de `src/test/utils.jsx`
- [X] T045 [US1] Implementar `src/components/BookCard.jsx` (tarjeta `bg-tostado/30 border-ocre-tierra`, título `text-espresso`, contador de copias con `text-cafe`; badge "Sin copias disponibles" con `bg-marron text-tostado`; enlace `Link` al detalle)
- [X] T046 [US1] Implementar `src/pages/CatalogPage.jsx`: `useEffect` → `fetchBooks()`; selectores de Zustand; estados `Loading`/`EmptyState`/`ErrorState` (`onRetry` = refetch); grid `grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4`; `h1` "Catálogo de obras"

**Checkpoint**: US1 funcional y probada de forma independiente (MVP).

---

## Phase 4: User Story 2 - Seguimiento de préstamos con alerta de vencimiento (Priority: P1)

**Goal**: Vista `/prestamos` con usuario, título, autor, ISBN, fecha de préstamo, días
solicitados y fecha de devolución; rojo + etiqueta para "Por vencer" (≤ 48 h) y "Vencido";
orden por fecha de devolución.

**Independent Test**: Abrir `/prestamos` → 11 préstamos ordenados; L03 y L10 "Vencido",
L04, L07, L01 "Por vencer" en rojo; L06 (vence en 2 días) "Al día" sin rojo.

### Tests for User Story 2 ⚠️

- [X] T047 [P] [US2] Tests `src/stores/loansStore.test.js`: `fetchLoans()` → `success` con 11 préstamos; `graphqlError('GetLoans', 401)` → `error.status === 401`; 500 → `error.status === 500`
- [X] T048 [P] [US2] Tests `src/components/LoanStatusBadge.test.jsx` con reloj fijo: "Al día" sin clases `red`; "Por vencer · quedan 7 horas"; "Vencido" sin tiempo restante
- [X] T049 [P] [US2] Tests `src/components/LoanCard.test.jsx` con reloj fijo: muestra usuario, título, autor, ISBN, "Prestado: dd/mm/aaaa", "Días solicitados: N", "Devolución: dd/mm/aaaa"; `data-status` = estado; préstamos `por-vencer`/`vencido` tienen clase de borde/fondo rojo y `al-dia` no
- [X] T050 [P] [US2] Tests `src/pages/LoansPage.test.jsx` con `vi.setSystemTime`: 11 préstamos en orden de `returnDate`; 3 "Por vencer" y 2 "Vencido"; `graphqlError('GetLoans', 401)` → mensaje de permiso + "Reintentar"; 500 → mensaje de servicio; lista vacía (`server.use` con `loans: []`) → "No hay préstamos activos"
- [X] T051 [P] [US2] E2E `cypress/e2e/loans.cy.js`: navega a Préstamos; 11 elementos; los 2 primeros con "Vencido" y fondo rojo; L06 (Sofía Herrera, Orgullo y prejuicio) con "Al día"; con `cy.clock(fecha fija)` antes de `cy.visit`, verifica el borde de 48 h; `cy.mockGraphqlError('GetLoans', 500)` → mensaje de error y la barra de navegación sigue funcionando

### Implementation for User Story 2

- [X] T052 [US2] Implementar `src/stores/loansStore.js` (`{ status, loans, error, fetchLoans }` con `getLoans`); exportar estado inicial y añadirlo a `resetStores()`
- [X] T053 [P] [US2] Implementar `src/components/LoanStatusBadge.jsx` (props `returnDate`, `now = new Date()`; usa `getLoanStatus`, `formatRemaining`, `STATUS_LABELS`; rojo `bg-red-100 text-red-800` para alertas, `bg-tostado text-espresso` para "Al día")
- [X] T054 [US2] Implementar `src/components/LoanCard.jsx` (`article` con `data-status`; alerta → `border-l-4 border-red-600 bg-red-50`; fechas con `formatDate`; incluye `LoanStatusBadge`)
- [X] T055 [US2] Implementar `src/pages/LoansPage.jsx`: `fetchLoans()` al montar; estados; `h1` "Préstamos activos"; resumen "N por vencer · M vencidos"; lista `grid gap-3 md:grid-cols-2 lg:grid-cols-1` (en `lg:` la tarjeta se presenta en fila tipo tabla con `lg:grid lg:grid-cols-7`)

**Checkpoint**: US1 y US2 funcionan de forma independiente.

---

## Phase 5: User Story 3 - Filtrar obras por género literario (Priority: P2)

**Goal**: Selector de género en el catálogo; máx. 10 obras por género ordenadas por título;
cada obra con copias y usuarios con copia prestada (nombre + fecha de devolución); filtro en
`?genero=`.

**Independent Test**: Elegir "Novela (Realismo mágico)" → solo "Cien años de soledad" y
"Pedro Páramo", cada una con sus prestatarios; recargar mantiene el filtro.

**Depende de**: US1 (amplía `CatalogPage`, `catalogStore` y `BookCard`).

### Tests for User Story 3 ⚠️

- [X] T056 [P] [US3] Ampliar `src/stores/catalogStore.test.js`: `fetchGenres()` → 8 géneros; `fetchBooks({ genre })` envía `limit=10` y guarda `total`; 400 con `restError` → `error.status === 400`
- [X] T057 [P] [US3] Tests `src/components/GenreFilter.test.jsx`: `select` con etiqueta "Género literario", opción "Todos los géneros" + géneros recibidos; cambiar opción llama `onChange(genre)`; con `total > shown` muestra "Mostrando 10 de N obras"
- [X] T058 [P] [US3] Tests `src/components/BorrowerList.test.jsx` con reloj fijo: lista nombres de usuarios con "devuelve dd/mm/aaaa" y `LoanStatusBadge`; sin prestatarios → "Sin préstamos activos"
- [X] T059 [P] [US3] Ampliar `src/pages/CatalogPage.test.jsx`: `renderRoute('/?genero=Novela%20(Realismo%20m%C3%A1gico)')` → 2 obras; seleccionar "Todos los géneros" → 10 obras y la URL sin `genero`; `?genero=Inexistente` → "No hay obras para este género" con botón "Ver todos los géneros"; 400 → "La solicitud no es válida." con enlace al catálogo
- [X] T060 [P] [US3] E2E `cypress/e2e/genre-filter.cy.js`: selecciona "Novela (Realismo mágico)" → 2 tarjetas con prestatarios (Ana Torres, Luis Fernández en Cien años de soledad); URL contiene `genero=`; `cy.reload()` mantiene el filtro; "Todos los géneros" → 10 tarjetas; atrás/adelante del navegador restaura el filtro

### Implementation for User Story 3

- [X] T061 [US3] Ampliar `src/stores/catalogStore.js` con `genres`, `genresStatus`, `fetchGenres()` y `fetchBooks({ genre })` que pasa `limit: MAX_PER_GENRE` cuando hay género
- [X] T062 [P] [US3] Implementar `src/components/GenreFilter.jsx` (`<label>` + `<select>` accesible, `w-full sm:w-auto`, colores de la paleta)
- [X] T063 [P] [US3] Implementar `src/components/BorrowerList.jsx` (lista de `borrowers` con `formatDate(returnDate)` y `LoanStatusBadge`)
- [X] T064 [US3] Integrar en `src/pages/CatalogPage.jsx` (`useSearchParams`: `genero` es la fuente de verdad; `useEffect` sobre `genero` → `fetchBooks({ genre })`; `fetchGenres()` al montar; estado vacío por género) y en `src/components/BookCard.jsx` (incluir `BorrowerList`)

**Checkpoint**: US1, US2 y US3 funcionan; el filtro es compartible por URL.

---

## Phase 6: User Story 4 - Ver usuarios y sus libros prestados (Priority: P3)

**Goal**: Vista `/usuarios` con cada usuario una vez y sus libros (título, autor, ISBN) con
fechas de préstamo y devolución, misma alerta roja.

**Independent Test**: Abrir `/usuarios` → 6 usuarios; Ana Torres con 2 libros, uno en rojo;
la suma de préstamos = 11.

### Tests for User Story 4 ⚠️

- [X] T065 [P] [US4] Tests `src/stores/usersStore.test.js`: `fetchUsers()` → 6 usuarios; `graphqlError('GetUsers', 404)` → `error.status === 404`
- [X] T066 [P] [US4] Tests `src/pages/UsersPage.test.jsx` con reloj fijo: 6 secciones (`h2` con nombre), cada préstamo con título, autor, ISBN, "Prestado", "Devolución" y badge; préstamo de Ana Torres "Por vencer" con clase roja; total de préstamos 11; vacío → "No hay préstamos activos"; 500 → mensaje + "Reintentar"
- [X] T067 [P] [US4] E2E `cypress/e2e/users.cy.js`: navega a Usuarios; 6 usuarios; Ana Torres con "Cien años de soledad" (Por vencer) y "1984" (Al día); `cy.mockGraphqlError('GetUsers', 401)` → mensaje de permiso

### Implementation for User Story 4

- [X] T068 [US4] Implementar `src/stores/usersStore.js` (`{ status, users, error, fetchUsers }` con `getUsers`); añadir a `resetStores()`
- [X] T069 [US4] Implementar `src/pages/UsersPage.jsx`: `h1` "Usuarios con préstamos"; una `section` por usuario con `h2` y lista de préstamos reutilizando `LoanStatusBadge` y `formatDate`; grid `grid gap-4 md:grid-cols-2 xl:grid-cols-3`; estados

**Checkpoint**: US4 funcional sin depender de US1–US3 (solo de Foundational y `LoanStatusBadge` de US2; si US2 no está, usar el badge una vez creado).

---

## Phase 7: User Story 5 - Ver el detalle de una obra (Priority: P3)

**Goal**: `/libros/:isbn` con todos los datos, copias y préstamos activos; 404 amigable.

**Independent Test**: Abrir `/libros/978-987-566-928-4` → "1984" con 2 préstamos;
`/libros/978-0-00-000000-0` → "No encontramos esta obra.".

### Tests for User Story 5 ⚠️

- [X] T070 [P] [US5] Tests `src/stores/bookDetailStore.test.js`: `fetchBook(isbn)` → `success` con la obra; ISBN inexistente → `error.status === 404`; `abc` → 400; cambiar de ISBN reinicia `book` a `null` durante la carga
- [X] T071 [P] [US5] Tests `src/pages/BookDetailPage.test.jsx`: `renderRoute('/libros/978-987-566-928-4')` → `h1` "1984", autor, ISBN, año, edición, género, copias y 2 préstamos con usuario y fechas; 404 → "No encontramos esta obra." + "Volver al catálogo"; `/libros/abc` → "La solicitud no es válida."; 500 → "Reintentar"
- [X] T072 [P] [US5] E2E `cypress/e2e/book-detail.cy.js`: desde el catálogo pulsa "Ver detalle" de "1984" → detalle con 2 préstamos; visita directa a `/libros/978-0-00-000000-0` → mensaje 404 y el enlace vuelve al catálogo

### Implementation for User Story 5

- [X] T073 [US5] Implementar `src/stores/bookDetailStore.js` (`{ status, book, error, fetchBook(isbn) }` con `getBook`); añadir a `resetStores()`
- [X] T074 [US5] Implementar `src/pages/BookDetailPage.jsx` (`useParams().isbn`; ficha `dl` con todos los campos; copias; `BorrowerList`; `ErrorState` con `context: 'book'`; enlace "← Volver al catálogo"; layout `lg:grid lg:grid-cols-3`)

**Checkpoint**: Todas las historias funcionan de forma independiente.

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Errores transversales, responsividad, CI/CD con quality gates y validación final.

- [X] T075 [P] E2E `cypress/e2e/errors.cy.js`: para REST (`/api/books`) y GraphQL (`GetLoans`) fuerza 400, 401, 404 y 500 con los comandos de `cypress/support/commands.js` y verifica mensaje en español, acción ("Reintentar"/"Volver al catálogo") y que la barra de navegación lleva a otra vista sin recargar; 400 natural con `/libros/abc`; consulta GraphQL inválida desde `cy.request`/`fetch` en la ventana → 400
- [X] T076 [P] E2E `cypress/e2e/responsive.cy.js`: para anchos 320, 640, 768, 1024, 1280 y 1536 px (`cy.viewport`) en `/`, `/prestamos` y `/usuarios`: sin scroll horizontal; número de columnas del catálogo 1/2/2/3/4/5 (comparando `offsetTop` de las primeras tarjetas)
- [X] T077 [P] Revisión de accesibilidad y color en `src/components/` y `src/pages/`: solo clases de la paleta y `red-*` en alertas; cada alerta con texto; contraste AA en combinaciones de texto principales; `lang="es"`; foco visible en enlaces y `select` (`focus-visible:ring-2 ring-ocre`)
- [X] T078 Crear `.github/workflows/ci.yml`: `on: push (main), pull_request`; `permissions: contents: read, pages: write, id-token: write`; `concurrency: pages`; job `unit` (checkout, `actions/setup-node` Node 22 con caché npm, `npm ci`, `npm run lint`, `npm run test:coverage`, paso "Quality gate ≥ 90%" que con `node -e` lee `coverage/coverage-summary.json` y hace `process.exit(1)` si `total.statements|branches|functions|lines.pct < 90`, y escribe la tabla de cobertura en `$GITHUB_STEP_SUMMARY`; sube `coverage/` como artefacto); job `e2e` (`needs: unit`; `npm ci`, `npm run e2e` con `cypress-io/github-action` o el script, sube `coverage-e2e`/screenshots en fallo); job `build` (`needs: [unit, e2e]`; `VITE_BASE=/LecturaParaTodos/ npm run build`; `actions/configure-pages`; `actions/upload-pages-artifact` con `dist/`); job `deploy` (`needs: build`; `if: github.event_name == 'push' && github.ref == 'refs/heads/main'`; `environment: github-pages`; `actions/deploy-pages`)
- [X] T079 [P] Crear `README.md` en español: descripción, enlace a la demo `https://carlosjrf.github.io/LecturaParaTodos/`, stack, scripts (tabla de quickstart.md), cómo forzar errores, nota "backend 100% simulado con MSW (REST + GraphQL ejecutable)", badge del workflow, y pasos manuales (rama `main`, Pages → Source "GitHub Actions")
- [X] T080 Ejecutar `npm run lint`, `npm run test:coverage` (≥ 90% en las 4 métricas) y `npm run e2e` (> 50%); añadir tests en los módulos bajo umbral hasta cumplir; nunca bajar umbrales
- [X] T081 Validar manualmente los escenarios 1–7 de `specs/001-book-loan-catalog/quickstart.md` con `npm run dev` y `npm run build && npm run preview` (con `VITE_BASE=/LecturaParaTodos/` para comprobar rutas profundas, `404.html` y el service worker bajo subruta)
- [X] T082 [P] Actualizar `CLAUDE.md` si alguna decisión cambió durante la implementación (rutas, comandos, nombres de archivos)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: sin dependencias.
- **Foundational (Phase 2)**: depende de Setup; BLOQUEA todas las historias.
- **US1 (Phase 3)** y **US2 (Phase 4)**: dependen solo de Foundational; paralelizables entre sí.
- **US3 (Phase 5)**: depende de US1 (amplía `CatalogPage`, `catalogStore`, `BookCard`) y usa
  `LoanStatusBadge` de US2 (T053).
- **US4 (Phase 6)**: depende de Foundational y de `LoanStatusBadge` (T053).
- **US5 (Phase 7)**: depende de Foundational y de `BorrowerList` (T063).
- **Polish (Phase 8)**: depende de todas las historias deseadas. T078 (CI) puede adelantarse
  tras US1 para tener el gate activo cuanto antes.

### Dentro de Foundational

- T008–T015 (dominio) en paralelo → T018/T019 (db) → T021/T022 (REST) y T023–T026 (GraphQL)
  → T027 (browser) → T028–T031 (servicios) → T032–T039 (UI base, router, main).
- T020 (setup de tests) antes de cualquier test que use `server`.

### Dentro de cada historia

- Tests primero (deben fallar) → store → componentes → página → E2E en verde.

### Parallel Opportunities

- Setup: T003–T007.
- Foundational: T008–T017, T023–T024, T028–T034, T039.
- Tras Foundational: US1 y US2 en paralelo; luego US3, US4 y US5 (US4 y US5 en paralelo).
- Polish: T075–T077, T079, T082.

---

## Parallel Example: User Story 2

```bash
# Tests de US2 en paralelo:
Task: "T047 Tests src/stores/loansStore.test.js"
Task: "T048 Tests src/components/LoanStatusBadge.test.jsx"
Task: "T049 Tests src/components/LoanCard.test.jsx"
Task: "T050 Tests src/pages/LoansPage.test.jsx"
Task: "T051 E2E cypress/e2e/loans.cy.js"

# Luego, en paralelo store y badge:
Task: "T052 src/stores/loansStore.js"
Task: "T053 src/components/LoanStatusBadge.jsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phase 1 Setup → Phase 2 Foundational.
2. Phase 3 US1 → validar: `/` muestra 10 obras con copias.
3. (Recomendado) adelantar T078 para que el pipeline con quality gate despliegue el MVP.

### Incremental Delivery

1. Setup + Foundational → base lista.
2. US1 (catálogo) → demo.
3. US2 (préstamos con alerta roja) → demo: cumple el objetivo central de seguimiento.
4. US3 (filtro por género) → US4 (usuarios) → US5 (detalle).
5. Polish: errores E2E, responsividad, CI/CD final, README.

Cada incremento debe mantener `npm run test:coverage` ≥ 90% para no bloquear el despliegue.

---

## Notes

- [P] = archivos distintos, sin dependencias pendientes.
- Tests con reloj fijo para todo lo relacionado con fechas.
- Hacer commit tras cada tarea o grupo lógico.
- Evitar: tareas vagas, conflictos en el mismo archivo, dependencias que rompan la
  independencia de las historias.
