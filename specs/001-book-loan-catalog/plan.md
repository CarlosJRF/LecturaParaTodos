# Implementation Plan: Catálogo y Seguimiento de Préstamos de Libros

**Branch**: `001-book-loan-catalog` | **Date**: 2026-12-18 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-book-loan-catalog/spec.md`

## Summary

SPA de solo lectura y sin login para la librería LecturaParaTodos: catálogo de 10 obras en
tarjetas con copias prestadas/disponibles y filtro por género (máx. 10), vista de préstamos
con fecha de préstamo, días solicitados y fecha de devolución (en rojo si vencen en ≤ 48 h o
ya vencieron), vista de usuarios con sus libros y detalle de obra. Todo el backend es mock con
MSW: el catálogo se sirve por REST y los préstamos/usuarios por GraphQL, con errores 400, 401,
404 y 500 simulables. Se construye con React 19 + Vite, Tailwind 4, React Router y Zustand;
se prueba con Vitest + RTL (≥ 90%) y Cypress (> 50%), y se despliega a GitHub Pages con
GitHub Actions bloqueado por quality gates.

## Technical Context

**Language/Version**: JavaScript (ES2023, JSX) sobre Node.js 22 LTS

**Primary Dependencies**: React 19, Vite 8, Tailwind CSS 4 (`@tailwindcss/vite`), React Router 8
(`react-router`), Zustand 5, MSW 3, `graphql` 16+ (esquema ejecutable dentro del mock)

**Storage**: N/A — datos semilla en memoria dentro del mock (`src/mocks/data/`)

**Testing**: Vitest 5 + jsdom + React Testing Library 16 + user-event + jest-dom, cobertura
`@vitest/coverage-v8`; Cypress 16 + `@cypress/code-coverage` + `vite-plugin-istanbul`

**Target Platform**: Navegadores modernos (últimas 2 versiones de Chrome, Firefox, Safari,
Edge), móvil y escritorio; hosting estático en GitHub Pages bajo `/LecturaParaTodos/`

**Project Type**: Aplicación web frontend (SPA) con backend mock en el mismo proyecto

**Performance Goals**: contenido principal visible < 2 s en banda ancha (SC-008); chunk de la
app < 250 KB gzip (resultado: 105 KB; el mock MSW + `graphql` va en un chunk aparte de 197 KB)

**Constraints**: solo lectura; sin login; mock obligatorio; REST **y** GraphQL; cobertura
unitaria ≥ 90% y E2E > 50%; mobile-first desde 320 px con 5 cortes; paleta fija + rojo de
alerta; textos en español

**Scale/Scope**: 10 obras, 6 usuarios, 11 préstamos simulados; 5 rutas (4 vistas + 404)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| # | Principio / sección | Cómo lo cumple el plan | Estado |
|---|---------------------|------------------------|--------|
| I | Solo lectura y acceso abierto | Solo `GET` REST y `Query` GraphQL; sin rutas de login ni formularios de escritura; datos semilla. | ✅ |
| II | Backend mock REST + GraphQL | MSW con handlers `http` (catálogo) y un handler GraphQL que ejecuta el esquema del contrato sobre los datos simulados (sin servidor real); contratos en `contracts/`; capa `src/services/` aislada. | ✅ |
| III | Calidad por pruebas (NO NEGOCIABLE) | Vitest+RTL con `thresholds` 90 en las 4 métricas; Cypress con cobertura instrumentada y `nyc check-coverage` > 50%; consultas por rol/texto. | ✅ |
| IV | Errores y casos límite | 400/404 naturales, 401/500 por sobrescritura de handlers (REST y GraphQL); estados cargando/vacío/éxito/error; borde de 48 h probado con reloj fijo. | ✅ |
| V | Mobile-first e identidad visual | Tailwind 4, `@theme` con la paleta, 5 cortes por defecto; rojo solo para la alerta + etiqueta textual. | ✅ |
| VI | Navegación y estado predecibles | React Router (4 vistas + 404), Zustand con 4 stores por dominio y selectores; filtro en la URL. | ✅ |
| VII | Simplicidad | Sin Apollo, sin librería de fechas, sin UI kit; `graphql` justificado (ya es dependencia de MSW; habilita validar el contrato); lógica de dominio en funciones puras (`src/domain/`). | ✅ |
| — | Restricciones tecnológicas | HTML/CSS/JS/React/Tailwind, Vite, español, repositorio público indicado. | ✅ |
| — | Flujo y quality gates | GitHub Actions `unit → e2e → build → deploy` con `needs`; gate explícito ≥ 90%. | ✅ |

**Resultado (pre-research)**: PASS, sin violaciones.
**Re-check post-diseño (Phase 1)**: PASS. Los contratos solo exponen lectura; la simulación de
errores no añade código condicional a la app salvo exponer `window.__msw` cuando corre bajo
Cypress (dentro de `src/mocks/browser.js`, excluido del bundle de lógica de negocio).

## Project Structure

### Documentation (this feature)

```text
specs/001-book-loan-catalog/
├── plan.md              # Este archivo
├── research.md          # Phase 0: decisiones técnicas (R1–R11)
├── data-model.md        # Phase 1: entidades, derivados, datos semilla
├── quickstart.md        # Phase 1: guía de ejecución y validación
├── contracts/
│   ├── rest-api.md      # Catálogo (REST)
│   ├── schema.graphql   # Préstamos y usuarios (GraphQL)
│   └── ui-routes.md     # Rutas, estados y mensajes de UI
├── checklists/
│   └── requirements.md
└── tasks.md             # Phase 2 (/speckit-tasks; no lo crea este comando)
```

### Source Code (repository root)

```text
.github/workflows/ci.yml        # unit → e2e → build → deploy (GitHub Pages)
public/mockServiceWorker.js     # generado por `msw init`
index.html
vite.config.js                  # react, tailwind, istanbul (solo VITE_COVERAGE), base
vitest.config.js                # jsdom, setup, coverage v8 + thresholds 90
cypress.config.js               # baseUrl, code-coverage
eslint.config.js
src/
├── main.jsx                    # arranca MSW (worker) y luego monta <RouterProvider>
├── router.jsx                  # createBrowserRouter: Layout + 4 vistas + 404
├── index.css                   # @import "tailwindcss" + @theme (paleta)
├── domain/                     # funciones puras, sin React
│   ├── loans.js                # computeReturnDate, getDueMoment, getLoanStatus, formatRemaining
│   ├── books.js                # availability, filterByGenre, sortByTitle, deriveGenres
│   ├── dates.js                # parseLocalDate, toISODate, formatDate (dd/mm/aaaa)
│   └── errors.js               # ApiError, getErrorMessage(status), getErrorAction(status)
├── services/
│   ├── httpClient.js           # fetch REST + normalización de errores
│   ├── graphqlClient.js        # fetch POST /graphql + normalización de errores
│   ├── booksApi.js             # getBooks({genre,limit}), getBook(isbn), getGenres()
│   └── loansApi.js             # getLoans(), getUsers()
├── stores/
│   ├── catalogStore.js
│   ├── bookDetailStore.js
│   ├── loansStore.js
│   └── usersStore.js
├── components/
│   ├── Layout.jsx  NavBar.jsx
│   ├── BookCard.jsx  BorrowerList.jsx  GenreFilter.jsx
│   ├── LoanCard.jsx  LoanStatusBadge.jsx
│   └── states/  Loading.jsx  EmptyState.jsx  ErrorState.jsx
├── pages/
│   ├── CatalogPage.jsx  BookDetailPage.jsx
│   ├── LoansPage.jsx  UsersPage.jsx  NotFoundPage.jsx
├── mocks/
│   ├── data/  books.js  users.js  loans.js   # semilla (préstamos con daysAgo/daysRequested)
│   ├── db.js                                  # arma Book/Loan/User derivados con src/domain
│   ├── graphql/  schema.graphql  resolvers.js  # esquema ejecutable (copia del contrato) + rootValue
│   ├── handlers/  rest.js  graphql.js  index.js  # graphql.js: buildSchema + graphql() → 200/400
│   ├── browser.js                             # setupWorker (+ window.__msw bajo Cypress)
│   └── node.js                                # setupServer para Vitest
└── test/
    ├── setup.js                # jest-dom, MSW server, reset de stores
    └── utils.jsx               # renderWithRouter(ruta)
# Tests unitarios colocados junto al código: *.test.js / *.test.jsx
cypress/
├── e2e/  catalog.cy.js  genre-filter.cy.js  loans.cy.js  users.cy.js
│         book-detail.cy.js  errors.cy.js  navigation.cy.js  responsive.cy.js
└── support/  e2e.js  commands.js   # cy.mockError(method, path|operation, status)
```

**Structure Decision**: Proyecto único (SPA) en la raíz del repositorio; el backend mock vive
en `src/mocks/` porque se ejecuta en el navegador (y en Node para Vitest), no como servidor
aparte. Capas: `domain` (puro) ← `services` (red) ← `stores` (estado) ← `pages/components`
(UI). Los tests unitarios van junto al archivo que prueban.

## Implementation Phases (resumen para tasks)

1. **Setup**: Vite + React, Tailwind + paleta, ESLint, Vitest + cobertura, Cypress, MSW init,
   scripts npm.
2. **Fundacional**: `src/domain/*` con tests (incluye borde de 48 h); datos semilla y `db.js`;
   handlers REST y GraphQL con tests de contrato; clientes `services/*` con errores
   normalizados; componentes de estado; `Layout`, `NavBar`, router y `NotFoundPage`.
3. **US1 (P1) Catálogo**: `catalogStore`, `BookCard`, `CatalogPage` + tests + E2E.
4. **US2 (P1) Préstamos**: `loansStore`, `LoanCard`, `LoanStatusBadge`, `LoansPage` + tests + E2E.
5. **US3 (P2) Filtro**: `GenreFilter`, `?genero=`, `BorrowerList` + tests + E2E.
6. **US4 (P3) Usuarios** y **US5 (P3) Detalle**: stores, páginas, tests, E2E.
7. **Errores y responsividad transversales**: E2E 400/401/404/500, viewports de los 5 cortes.
8. **CI/CD**: `ci.yml` con gates y despliegue a Pages; verificación final de cobertura.

## Complexity Tracking

Sin violaciones de la constitución: no aplica.
