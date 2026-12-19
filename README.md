# 📚 LecturaParaTodos

[![CI/CD](https://github.com/CarlosJRF/LecturaParaTodos/actions/workflows/ci.yml/badge.svg)](https://github.com/CarlosJRF/LecturaParaTodos/actions/workflows/ci.yml)

Web de **solo lectura y sin login** para consultar el catálogo de una librería y dar
seguimiento a los préstamos de libros. Los préstamos que vencen en **48 horas o menos**, o que
ya vencieron, se marcan en **rojo**.

**Demo:** https://carlosjrf.github.io/LecturaParaTodos/

## Funcionalidades

| Vista | Ruta | Qué muestra |
|-------|------|-------------|
| Catálogo | `/` | 10 obras en tarjetas: título, autor, ISBN, año, edición, género, copias prestadas y disponibles, y usuarios con copia prestada. |
| Filtro por género | `/?genero=…` | Máximo 10 obras por género. El filtro queda en la URL (se puede recargar o compartir). |
| Préstamos | `/prestamos` | Usuario, libro, fecha de préstamo, días solicitados y fecha de devolución, ordenados por vencimiento. En rojo: "Por vencer" (≤ 48 h) y "Vencido". |
| Usuarios | `/usuarios` | Cada usuario con los libros que tiene prestados. |
| Detalle de obra | `/libros/:isbn` | Ficha completa y préstamos activos de la obra. |

Los errores **400, 401, 404 y 500** muestran un mensaje en español con "Reintentar" o
"Volver al catálogo", y la navegación sigue funcionando.

## Backend 100% simulado

No existe ningún servidor. [MSW](https://mswjs.io/) intercepta las peticiones dentro del
navegador (service worker) y dentro de Node en las pruebas:

- **REST** (`GET /api/books`, `/api/books/:isbn`, `/api/genres`): catálogo, detalle y géneros.
- **GraphQL** (`POST /graphql`, consultas `GetLoans` y `GetUsers`): préstamos y usuarios. El
  mock **ejecuta** el esquema (`src/mocks/graphql/schema.graphql`) con el paquete `graphql`:
  devuelve solo los campos pedidos y responde 400 si la consulta no es válida.

Las fechas de los préstamos se calculan a partir de hoy, así que la demo siempre tiene 3
préstamos por vencer, 2 vencidos y 6 al día.

Contratos: `specs/001-book-loan-catalog/contracts/`.

## Stack

React 19 · Vite 8 · Tailwind CSS 4 · React Router 8 · Zustand 5 · MSW 3 · GraphQL 16 ·
Vitest 5 + React Testing Library · Cypress 16 · ESLint 10 · Node 22.

Paleta: tostado `#D2B48C`, miel `#D29340`, ocre `#CC7722`, ocre-tierra `#B9935A`,
café `#6F4E37`, marrón `#7B3F00`, espresso `#5C4033`. Diseño mobile-first con los 5 cortes
de Tailwind (`sm` `md` `lg` `xl` `2xl`).

## Comandos

```bash
npm ci                 # instalar (usa legacy-peer-deps desde .npmrc)
npm run dev            # http://localhost:5173
npm run lint
npm test               # pruebas unitarias
npm run test:coverage  # falla si la cobertura baja del 90%
npm run build          # dist/ + 404.html para las rutas de la SPA en GitHub Pages
npm run e2e            # build instrumentado + Cypress + cobertura E2E (> 50%)
npm run e2e:open       # Cypress interactivo contra npm run dev
```

## Forzar errores

- **Vitest**: `server.use(restError('/api/books', 500))` o `server.use(graphqlError('GetLoans', 401))`
  (desde `src/mocks/handlers`).
- **Cypress**: `cy.mockRestError('/api/books', 500)` y `cy.mockGraphqlError('GetLoans', 401)`.
  Usan el worker expuesto en `window.__msw`, porque `cy.intercept` no ve las peticiones que
  atiende el service worker.
- **Naturales**: `/libros/abc` (400), `/libros/978-0-00-000000-0` (404), una consulta GraphQL
  inválida (400).

## CI/CD y quality gates

`.github/workflows/ci.yml` ejecuta `unit → e2e → build → deploy`:

1. **unit**: lint, pruebas unitarias con cobertura y un *quality gate* que falla si cualquier
   métrica baja del **90%**.
2. **e2e**: Cypress con cobertura instrumentada (umbral > 50%).
3. **build** y **deploy** a GitHub Pages: solo se ejecutan si los pasos anteriores pasan, y el
   despliegue solo ocurre con un push a `main`.

Pasos manuales en GitHub (una vez):

1. La rama por defecto debe llamarse `main` (`git branch -M main`).
2. Settings → Pages → Source: **GitHub Actions**.

## Documentación del proyecto

- Constitución: `.specify/memory/constitution.md`
- Especificación, plan, contratos y tareas: `specs/001-book-loan-catalog/`
- Guía rápida para desarrollo: `CLAUDE.md`
