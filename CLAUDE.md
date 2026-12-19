# LecturaParaTodos — Guía del proyecto

Web de **solo lectura y sin login** para seguir los préstamos de libros de una librería.
Los documentos completos están en `specs/` y `.specify/memory/constitution.md`. Este
archivo es el resumen de consulta rápida.

## Reglas que no se negocian (constitución v1.0.0)

- **Solo lectura**: sin login, sin crear, editar ni borrar. Datos precargados en el mock.
- **Backend 100% mock (MSW)**, consumido por **REST y GraphQL** a través de `src/services/`.
  No existe ningún servidor real. El mock GraphQL **ejecuta** el esquema
  (`src/mocks/graphql/schema.graphql`, igual a `contracts/schema.graphql`) con `buildSchema` +
  `graphql()` sobre los datos simulados: devuelve solo los campos pedidos y 400 si la consulta
  es inválida.
  Los componentes nunca llaman a `fetch` directamente.
- **Cobertura**: unitaria **≥ 90%** (statements, branches, functions, lines) con Vitest + RTL;
  E2E **> 50%** con Cypress. Ningún umbral se baja para que pase un cambio.
- **Errores 400, 401, 404 y 500** simulables y con mensaje en español; la navegación siempre
  sigue funcionando.
- **Mobile-first** con los 5 cortes de Tailwind (`sm` `md` `lg` `xl` `2xl`), desde 320 px.
- **Paleta fija** (`@theme` en `src/index.css`): tostado `#D2B48C`, miel `#D29340`, ocre
  `#CC7722`, ocre-tierra `#B9935A`, café `#6F4E37`, marrón `#7B3F00`, espresso `#5C4033`. El
  **rojo** se usa solo para la alerta de vencimiento y siempre va con una etiqueta de texto.
- **React Router + Zustand**; lógica de dominio en funciones puras (`src/domain/`).
- **JavaScript** (no TypeScript). Textos de la interfaz en español.
- **Despliegue**: GitHub Actions → GitHub Pages; **sin despliegue** si los tests unitarios
  fallan o la cobertura baja de 90%.

## Feature activa: `001-book-loan-catalog`

Spec: `specs/001-book-loan-catalog/spec.md` · Plan: `specs/001-book-loan-catalog/plan.md`

### Qué hace

| Historia | Prioridad | Resumen |
|----------|-----------|---------|
| US1 Catálogo | P1 | 10 obras en tarjetas con título, autor, ISBN, año, edición, género y copias prestadas/disponibles. |
| US2 Préstamos | P1 | Usuario, libro, fecha de préstamo, días solicitados, fecha de devolución; en **rojo** si vence en ≤ 48 h ("Por vencer") o ya venció ("Vencido"). |
| US3 Filtro por género | P2 | Máximo 10 por género, con los usuarios que tienen copia prestada; el filtro va en la URL (`?genero=`). |
| US4 Usuarios | P3 | Cada usuario con sus libros prestados y fechas. |
| US5 Detalle de obra | P3 | `/libros/:isbn`; "No encontramos esta obra." si el ISBN no existe. |

### Stack

React 19 · Vite 8 · Tailwind CSS 4 · React Router 8 · Zustand 5 · MSW 3 · Vitest 5 + RTL 16 ·
Cypress 16 · ESLint 10 · Node 22.

### Rutas y protocolo

| Ruta | Vista | Datos |
|------|-------|-------|
| `/` (`?genero=`) | Catálogo + filtro | REST `GET /api/books`, `GET /api/genres` |
| `/libros/:isbn` | Detalle | REST `GET /api/books/:isbn` |
| `/prestamos` | Préstamos | GraphQL `GetLoans` |
| `/usuarios` | Usuarios | GraphQL `GetUsers` |
| `*` | Página no encontrada | — |

Contratos: `specs/001-book-loan-catalog/contracts/` (`rest-api.md`, `schema.graphql`,
`ui-routes.md`).

### Reglas de dominio clave

- `returnDate = loanDate + daysRequested` (días de calendario, formato `YYYY-MM-DD`).
- Vence a las **23:59:59.999 hora local** de `returnDate`.
- Estado: `vencido` si ya pasó · `por-vencer` si faltan **≤ 48 h** (incluido el valor exacto) ·
  `al-dia` en otro caso. Se calcula siempre con `now` como parámetro.
- `availableCopies = totalCopies − préstamos activos` (nunca negativo).
- Las fechas de los préstamos semilla son **relativas a hoy**: siempre hay 3 por vencer,
  2 vencidos, 6 al día y una obra sin copias (El Principito).
- Nunca usar `new Date('YYYY-MM-DD')` (lo interpreta como UTC): usar `parseLocalDate`.

### Errores

| status | Mensaje | Acción |
|--------|---------|--------|
| 400 | La solicitud no es válida. | Volver al catálogo |
| 401 | No tienes permiso para consultar esta información en este momento. | Reintentar |
| 404 | No encontramos esta obra. / No encontramos la información solicitada. | Volver al catálogo |
| 500 | Ocurrió un error en el servicio, inténtalo más tarde. | Reintentar |

400 y 404 ocurren de forma natural (`limit` inválido, ISBN mal formado o inexistente, consulta
GraphQL que no valida contra el esquema). 401 y
500 se fuerzan con `server.use(restError(path, status))` / `server.use(graphqlError(op, status))`
en Vitest y con `cy.mockRestError` / `cy.mockGraphqlError` en Cypress (usan `window.__msw`;
`cy.intercept` no ve las peticiones que atiende el service worker). El handler GraphQL es un
`http.post('*/graphql')`: MSW 3 ya no tiene `graphql.query()` global.

### Estructura

```text
src/domain/      lógica pura (fechas, estado de préstamo, disponibilidad, errores)
src/services/    clientes REST y GraphQL → ApiError(status)
src/stores/      Zustand: catalogStore, bookDetailStore, loansStore, usersStore
src/components/  Layout, NavBar, BookCard, GenreFilter, LoanCard, LoanStatusBadge, states/
src/pages/       CatalogPage, BookDetailPage, LoansPage, UsersPage, NotFoundPage
src/mocks/       data/ (semilla), db.js, graphql/ (schema + resolvers), handlers/, browser.js, node.js
src/test/        setup.js, utils.jsx (renderRoute, freezeDate), stores.js (resetStores)
                 (los tests unitarios van junto al archivo: *.test.js / *.test.jsx)
cypress/e2e/     specs E2E por historia + errors.cy.js + responsive.cy.js
.github/workflows/ci.yml   unit → e2e → build → deploy
```

### Comandos

```bash
npm run dev            # http://localhost:5173
npm run lint
npm test               # Vitest
npm run test:coverage  # falla por debajo del 90%
npm run build          # dist/ + 404.html (fallback de la SPA en Pages)
npm run e2e            # build instrumentado + Cypress + cobertura > 50%
```

### Estado

Implementación completa (82/82 tareas). Unitarias: 172 tests, cobertura 100%. E2E: 33 tests,
cobertura 95.5% de líneas. Notas:

- `.npmrc` con `legacy-peer-deps=true` (choque de peers opcionales de Babel entre
  `@cypress/code-coverage` y `@vitejs/plugin-react`). `npm ci` en CI lo respeta.
- Para probar el build bajo `/LecturaParaTodos/`, `vite preview` también necesita
  `VITE_BASE=/LecturaParaTodos/`.
- Los tests de fechas fijan solo `Date` (`freezeDate`) para no romper MSW ni user-event.

### Pasos de implementación

1. Setup (Vite, Tailwind + paleta, ESLint, Vitest, Cypress, MSW).
2. Base: `domain/` + datos semilla + handlers + `services/` + layout, router y 404.
3. US1 Catálogo → 4. US2 Préstamos → 5. US3 Filtro → 6. US4 Usuarios y US5 Detalle.
7. E2E de errores y responsividad.
8. CI/CD con quality gates y despliegue a Pages.

### Pendiente fuera del código

- Renombrar la rama local a `main` (`git branch -M main`) antes de subir a
  `https://github.com/CarlosJRF/LecturaParaTodos`.
- En GitHub: Settings → Pages → Source = **GitHub Actions**.

## Convenciones de trabajo

- Flujo Spec Kit: `/speckit-specify` → `/speckit-plan` → `/speckit-tasks` → `/speckit-implement`.
- Tests con consultas accesibles (`getByRole`, `getByText`); `data-testid` solo si no hay
  alternativa. Para fechas, usar reloj fijo (`vi.setSystemTime`, `cy.clock`).
- Toda dependencia nueva fuera del stack se justifica en el plan.
