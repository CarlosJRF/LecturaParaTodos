# Contrato de UI — Rutas, vistas y estados

Router: `createBrowserRouter` con `basename = import.meta.env.BASE_URL`. Todas las rutas
cuelgan de `Layout` (cabecera + navegación persistente + `<Outlet>`).

| Ruta | Vista | Datos (protocolo) | Store | Historias |
|------|-------|-------------------|-------|-----------|
| `/` | `CatalogPage` — catálogo en tarjetas + filtro de género | `GET /api/books`, `GET /api/genres` (REST) | `catalogStore` | US1, US3 |
| `/?genero=<etiqueta>` | `CatalogPage` filtrada (máx. 10) | `GET /api/books?genre=…&limit=10` (REST) | `catalogStore` | US3 |
| `/libros/:isbn` | `BookDetailPage` | `GET /api/books/:isbn` (REST) | `bookDetailStore` | US5 |
| `/prestamos` | `LoansPage` — préstamos con seguimiento | `GetLoans` (GraphQL) | `loansStore` | US2 |
| `/usuarios` | `UsersPage` — usuarios y sus libros | `GetUsers` (GraphQL) | `usersStore` | US4 |
| `*` | `NotFoundPage` — "Página no encontrada" | — | — | FR-025 |

Navegación persistente (`NavBar`): "Catálogo" (`/`), "Préstamos" (`/prestamos`),
"Usuarios" (`/usuarios`); el enlace activo se marca con `aria-current="page"`.

## Estados por vista (FR-022)

| Estado | Contenido | Rol accesible |
|--------|-----------|---------------|
| Cargando | "Cargando…" con indicador | `role="status"` |
| Vacío | Catálogo/filtro: "No hay obras para este género". Préstamos/usuarios: "No hay préstamos activos". | `role="status"` |
| Éxito | Lista/tarjetas | `list` / `article` |
| Error | Mensaje por código (tabla abajo) + acción | `role="alert"` |

## Mensajes de error (FR-023, FR-024)

| status | Mensaje | Acción |
|--------|---------|--------|
| 400 | "La solicitud no es válida." | Enlace "Volver al catálogo" (`/`, sin filtros) |
| 401 | "No tienes permiso para consultar esta información en este momento." | Botón "Reintentar" |
| 404 | "No encontramos esta obra." (detalle) / "No encontramos la información solicitada." (resto) | Enlace "Volver al catálogo" |
| 500 (y cualquier otro / error de red) | "Ocurrió un error en el servicio, inténtalo más tarde." | Botón "Reintentar" |

La navegación (`NavBar`) permanece visible y operativa en todos los estados.

## Componentes de presentación clave

- **`BookCard`** (`article`, encabezado = título): autor, ISBN, año, edición, género,
  "Prestadas: N · Disponibles: M"; si `availableCopies = 0` → "Sin copias disponibles";
  lista de `borrowers` (nombre + "devuelve dd/mm/aaaa") con su `LoanStatusBadge`; enlace al
  detalle.
- **`GenreFilter`** (`select` con etiqueta "Género literario"): "Todos los géneros" + géneros;
  actualiza `?genero=`; muestra "Mostrando 10 de N" cuando `total > 10`.
- **`LoanCard`**: usuario, título, autor, ISBN, fecha de préstamo, días solicitados, fecha de
  devolución, `LoanStatusBadge`. Si el estado es `por-vencer` o `vencido` → borde/fondo rojo
  (`data-status` en el elemento para tests).
- **`LoanStatusBadge`**: texto "Al día" / "Por vencer · quedan X" / "Vencido".

## Responsividad (principio V)

| Corte | Ancho | Catálogo (columnas) | Préstamos |
|-------|-------|---------------------|-----------|
| base | < 640 | 1 | tarjetas apiladas |
| `sm` | ≥ 640 | 2 | tarjetas apiladas |
| `md` | ≥ 768 | 2 + nav horizontal | 2 columnas |
| `lg` | ≥ 1024 | 3 | tabla |
| `xl` | ≥ 1280 | 4 | tabla |
| `2xl` | ≥ 1536 | 5 | tabla con contenedor máx. |
