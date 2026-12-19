# Quickstart: validar la feature de punta a punta

**Feature**: `001-book-loan-catalog`

Guía de ejecución y verificación. Contratos en [contracts/](./contracts/); datos y estados
esperados en [data-model.md](./data-model.md).

## Prerrequisitos

- Node.js 22 LTS y npm 10.
- Navegador Chromium/Chrome o Electron (incluido con Cypress) para E2E.

## Instalación y arranque

```bash
npm ci
npx msw init public/ --save   # solo la primera vez: genera public/mockServiceWorker.js
npm run dev                   # http://localhost:5173
```

## Scripts esperados (`package.json`)

| Script | Qué hace | Resultado esperado |
|--------|----------|--------------------|
| `npm run lint` | ESLint sobre `src/` y `cypress/` | 0 errores |
| `npm test` | Vitest en modo run | Todos los tests en verde |
| `npm run test:coverage` | Vitest + cobertura v8 | Falla si statements/branches/functions/lines < 90% |
| `npm run build` | Build de producción + copia `404.html` | `dist/` generado |
| `npm run e2e` | Build instrumentado + `vite preview` + `cypress run` + `nyc check-coverage` | Specs en verde y cobertura E2E > 50% |
| `npm run e2e:open` | Cypress interactivo contra `npm run dev` | — |

## Escenarios de validación manual

Con `npm run dev`:

1. **US1 — Catálogo sin login**: abrir `/` → se ve directamente la cabecera y 10 tarjetas.
   "El Principito" muestra "Prestadas: 2 · Disponibles: 0" y "Sin copias disponibles".
2. **US2 — Seguimiento**: navegar a "Préstamos" → 11 préstamos ordenados por fecha de
   devolución; los 2 primeros (vencidos, L03 y L10) y los 3 "por vencer" (L04, L07, L01)
   en rojo con su etiqueta; L06 (vence en 2 días) **no** está en rojo.
3. **US3 — Filtro**: en el catálogo elegir "Novela (Realismo mágico)" → solo "Cien años de
   soledad" y "Pedro Páramo"; la URL contiene `?genero=`; recargar mantiene el filtro;
   "Todos los géneros" restaura las 10 obras.
4. **US4 — Usuarios**: "Usuarios" → 6 usuarios, cada uno una vez; Ana Torres con 2 libros
   (uno en rojo).
5. **US5 — Detalle**: pulsar la tarjeta "1984" → detalle con 2 préstamos. Abrir
   `/libros/978-0-00-000000-0` → "No encontramos esta obra." con enlace al catálogo.
6. **Ruta inexistente**: `/no-existe` → "Página no encontrada".
7. **Responsividad**: en DevTools, anchos 320, 640, 768, 1024, 1280 y 1536 px → sin scroll
   horizontal; columnas del catálogo 1/2/2/3/4/5.

## Escenarios de error (automatizados)

| Código | Cómo se provoca | Esperado |
|--------|-----------------|----------|
| 400 | `GET /api/books?genre=X&limit=0` / ISBN mal formado en `/libros/abc` | "La solicitud no es válida." + "Volver al catálogo" |
| 401 | `worker.use(...)`/`server.use(...)` devolviendo 401 en `GetLoans` | Mensaje de permiso + "Reintentar" |
| 404 | `/libros/978-0-00-000000-0` | "No encontramos esta obra." |
| 500 | Sobrescribir `GET /api/books` con 500 | Mensaje de error del servicio + "Reintentar" (al reintentar sin la sobrescritura, se ve el catálogo) |

En todos los casos la navegación sigue funcionando sin recargar.

## Borde de 48 horas (automatizado)

Con reloj fijo (`vi.setSystemTime` / `cy.clock`): un préstamo cuyo `due` está exactamente a
48 h → "Por vencer"; a 48 h + 1 min → "Al día"; 1 ms después de `due` → "Vencido".

## CI/CD

1. `git branch -M main` y subir a `https://github.com/CarlosJRF/LecturaParaTodos`.
2. En GitHub: Settings → Pages → Source: **GitHub Actions**.
3. Un push a `main` ejecuta `unit` → `e2e` → `build` → `deploy`. Si la cobertura unitaria
   baja de 90% o falla un test, los jobs siguientes no corren y **no hay despliegue**.
4. La web publicada queda en `https://carlosjrf.github.io/LecturaParaTodos/`.
