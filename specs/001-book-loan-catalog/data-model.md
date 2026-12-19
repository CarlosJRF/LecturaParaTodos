# Data Model: Catálogo y Seguimiento de Préstamos de Libros

**Feature**: `001-book-loan-catalog` | **Date**: 2026-12-18

Todos los datos son de solo lectura y viven en el mock (`src/mocks/data/`). Los campos
**derivados** se calculan con las funciones puras de `src/domain/` (la misma función la usa el
mock al armar respuestas y la UI al presentar), de modo que no hay dos fuentes de verdad.

## Entidades

### Book (Obra)

| Campo | Tipo | Reglas |
|-------|------|--------|
| `isbn` | string | Identificador único. Formato con guiones: `^97[89]-\d{1,5}-\d{1,7}-\d{1,7}-\d$` (13 dígitos). |
| `title` | string | No vacío. |
| `author` | string | No vacío. |
| `year` | integer | Año de publicación de la edición, 1450–año actual. |
| `edition` | string | Editorial y colección. |
| `genre` | string | Etiqueta completa, p. ej. `Novela (Realismo mágico)`. |
| `totalCopies` | integer | Simulado, 1–5. |
| `borrowedCopies` | integer | **Derivado**: número de préstamos activos de la obra. |
| `availableCopies` | integer | **Derivado**: `totalCopies − borrowedCopies`, siempre ≥ 0. |
| `borrowers` | Borrower[] | **Derivado**: usuarios con copia prestada (ver abajo). |

**Borrower** (vista embebida de un préstamo dentro de una obra): `loanId`, `userId`,
`userName`, `loanDate`, `daysRequested`, `returnDate`.

**Invariantes**: `borrowedCopies + availableCopies = totalCopies`;
`borrowers.length = borrowedCopies`; `borrowedCopies ≤ totalCopies`.

### Genre (Género literario)

| Campo | Tipo | Reglas |
|-------|------|--------|
| `name` | string | Valor distinto de `Book.genre`. |
| `count` | integer | Obras del catálogo con ese género. |

Ordenado alfabéticamente (`localeCompare('es')`). No es una tabla: se deriva del catálogo.

### User (Usuario)

| Campo | Tipo | Reglas |
|-------|------|--------|
| `id` | string | `u01`…`u06`. |
| `name` | string | Nombre ficticio. |
| `loans` | Loan[] | **Derivado**: préstamos activos del usuario. Solo se listan usuarios con ≥ 1. |

### Loan (Préstamo)

| Campo | Tipo | Reglas |
|-------|------|--------|
| `id` | string | `L01`…`L11`. |
| `userId` | string | Referencia a `User.id`. |
| `isbn` | string | Referencia a `Book.isbn`. |
| `loanDate` | string `YYYY-MM-DD` | **Relativa a hoy**: `hoy − daysAgo` (calculada al atender la petición). No futura. |
| `daysRequested` | integer | 1–60. |
| `returnDate` | string `YYYY-MM-DD` | **Derivado**: `loanDate + daysRequested` días de calendario (FR-012). |
| `status` | enum | **Derivado en la UI** con `now`: `al-dia`, `por-vencer`, `vencido`. |

### Estado de vencimiento (Loan.status)

Momento de vencimiento `due = returnDate a las 23:59:59.999 hora local`.

| Estado | Condición | Presentación |
|--------|-----------|--------------|
| `vencido` | `now > due` | Rojo + etiqueta "Vencido" (sin tiempo restante). |
| `por-vencer` | `0 ≤ due − now ≤ 48 h` | Rojo + etiqueta "Por vencer" + tiempo restante. |
| `al-dia` | `due − now > 48 h` | Estilo normal + etiqueta "Al día". |

No es una máquina de estados persistida: el estado avanza solo con el paso del tiempo
(`al-dia → por-vencer → vencido`) y se recalcula en cada render con el `now` actual.

## Relaciones

```text
User 1 ──── * Loan * ──── 1 Book
Book * ──── 1 Genre (por etiqueta)
```

## Datos semilla

### Obras y copias

| # | ISBN | Título | Total | Préstamos | Disponibles |
|---|------|--------|-------|-----------|-------------|
| 1 | 978-84-204-7183-9 | Cien años de soledad | 4 | 2 | 2 |
| 2 | 978-84-206-6565-8 | Crimen y castigo | 3 | 1 | 2 |
| 3 | 978-987-566-928-4 | 1984 | 5 | 2 | 3 |
| 4 | 978-84-376-0640-8 | Odisea | 2 | 0 | 2 |
| 5 | 978-84-9181-608-9 | Orgullo y prejuicio | 3 | 1 | 2 |
| 6 | 978-84-206-5136-1 | La metamorfosis | 3 | 0 | 3 |
| 7 | 978-84-7888-719-4 | El Principito | 2 | 2 | **0** (sin copias) |
| 8 | 978-84-9793-005-5 | Fahrenheit 451 | 4 | 1 | 3 |
| 9 | 978-84-204-1470-6 | Rayuela | 2 | 1 | 1 |
| 10 | 978-84-376-0418-3 | Pedro Páramo | 3 | 1 | 2 |

Resto de campos (autor, año, edición, género): ver "Catálogo semilla" en [spec.md](./spec.md).

### Usuarios

`u01` Ana Torres · `u02` Luis Fernández · `u03` María González · `u04` Jorge Ramírez ·
`u05` Sofía Herrera · `u06` Diego Castillo

### Préstamos (relativos a hoy)

`vence en` = `daysRequested − daysAgo` (días respecto a hoy).

| ID | Usuario | Obra | daysAgo | daysRequested | Vence en | Estado esperado |
|----|---------|------|---------|---------------|----------|-----------------|
| L01 | u01 Ana Torres | Cien años de soledad | 13 | 14 | +1 | por-vencer |
| L02 | u02 Luis Fernández | Cien años de soledad | 2 | 21 | +19 | al-dia |
| L03 | u03 María González | Crimen y castigo | 20 | 14 | −6 | vencido |
| L04 | u04 Jorge Ramírez | 1984 | 7 | 7 | 0 (hoy) | por-vencer |
| L05 | u01 Ana Torres | 1984 | 3 | 14 | +11 | al-dia |
| L06 | u05 Sofía Herrera | Orgullo y prejuicio | 5 | 7 | +2 | al-dia (borde: 48–72 h) |
| L07 | u06 Diego Castillo | El Principito | 10 | 10 | 0 (hoy) | por-vencer |
| L08 | u02 Luis Fernández | El Principito | 4 | 30 | +26 | al-dia |
| L09 | u03 María González | Fahrenheit 451 | 1 | 14 | +13 | al-dia |
| L10 | u04 Jorge Ramírez | Rayuela | 16 | 15 | −1 | vencido |
| L11 | u05 Sofía Herrera | Pedro Páramo | 6 | 21 | +15 | al-dia |

Garantiza en cualquier fecha: 3 "por vencer", 2 "vencidos", 6 "al día" (FR-020) y una obra
sin copias disponibles.

## Validaciones del mock (generan 400)

- `limit` de `GET /api/books` debe ser entero 1–10 (por defecto 10; solo se aplica cuando hay `genre`).
- `isbn` de `GET /api/books/:isbn` debe cumplir el formato de ISBN; si cumple pero no existe → 404.
- GraphQL: cualquier consulta que no valide contra el esquema (sintaxis, campo inexistente,
  sin operación) → 400 con el arreglo `errors`.
- `genre` inexistente → 200 con lista vacía (la UI muestra "No hay obras para este género").
