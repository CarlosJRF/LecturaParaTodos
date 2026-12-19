# Contrato REST (mock) — Catálogo

Base: `${import.meta.env.BASE_URL}api` → en local `/api`, en GitHub Pages
`/LecturaParaTodos/api`. Servido por handlers MSW (`src/mocks/handlers/rest.js`).
Todas las respuestas son `application/json`. Solo método `GET` (sin escritura, principio I).

## Formato de error (todos los endpoints)

```json
{ "error": { "status": 404, "code": "NOT_FOUND", "message": "Obra no encontrada" } }
```

| status | code | Cuándo |
|--------|------|--------|
| 400 | `BAD_REQUEST` | Parámetro inválido (`limit`, formato de ISBN). |
| 401 | `UNAUTHORIZED` | Solo simulado (sobrescritura de handler). |
| 404 | `NOT_FOUND` | ISBN válido pero inexistente. |
| 500 | `INTERNAL_ERROR` | Solo simulado (sobrescritura de handler). |

El cliente (`src/services/httpClient.js`) convierte cualquier respuesta no-OK en
`ApiError { status, code, message }`; la UI elige el mensaje en español por `status`
(`src/domain/errors.js`), nunca muestra `message` del servidor tal cual.

---

## `GET /api/books`

Lista del catálogo, opcionalmente filtrada por género.

**Query params**

| Nombre | Tipo | Obligatorio | Reglas |
|--------|------|-------------|--------|
| `genre` | string | No | Etiqueta de género exacta. Si se omite → catálogo completo. |
| `limit` | integer | No | 1–10, por defecto 10. Solo se aplica con `genre`. Otro valor → 400. |

**200**

```json
{
  "items": [
    {
      "isbn": "978-84-204-7183-9",
      "title": "Cien años de soledad",
      "author": "Gabriel García Márquez",
      "year": 2017,
      "edition": "Alfaguara (Edición Conmemorativa RAE y ASALE)",
      "genre": "Novela (Realismo mágico)",
      "totalCopies": 4,
      "borrowedCopies": 2,
      "availableCopies": 2,
      "borrowers": [
        {
          "loanId": "L01",
          "userId": "u01",
          "userName": "Ana Torres",
          "loanDate": "2026-12-05",
          "daysRequested": 14,
          "returnDate": "2026-12-19"
        }
      ]
    }
  ],
  "total": 2,
  "genre": "Novela (Realismo mágico)"
}
```

- `items` ordenado alfabéticamente por `title` (`localeCompare('es')`).
- `total` = obras que coinciden antes de aplicar `limit` (permite "mostrando 10 de N").
- `genre` = `null` cuando no se filtra.
- Género inexistente → `200` con `items: []`, `total: 0`.

**400** `limit=abc`, `limit=0`, `limit=11`.

---

## `GET /api/books/:isbn`

Detalle de una obra (mismo objeto que un elemento de `items`).

**200** → `Book` completo con `borrowers`.
**400** → `:isbn` no cumple el formato de ISBN-13 con guiones.
**404** → formato válido pero no existe en el catálogo.

---

## `GET /api/genres`

**200**

```json
{
  "items": [
    { "name": "Novela (Antinovela / Surrealismo)", "count": 1 },
    { "name": "Novela (Ciencia ficción distópica)", "count": 2 },
    { "name": "Novela (Realismo mágico)", "count": 2 }
  ]
}
```

Ordenado alfabéticamente; sin repetidos. Con el catálogo semilla: 8 géneros.
