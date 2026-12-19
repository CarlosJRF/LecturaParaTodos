# Feature Specification: Catálogo y Seguimiento de Préstamos de Libros

**Feature Branch**: `001-book-loan-catalog`

**Created**: 2026-12-18

**Status**: Draft

**Input**: User description: "Sistema de gestión de préstamos de libros LecturaParaTodos (solo
lectura, sin login). Catálogo inicial en tarjetas con 10 obras de la literatura universal;
filtrado por género literario (máximo 10 libros por género) con copias prestadas/disponibles,
detalles del libro y usuarios con copias prestadas; visualización de préstamos con usuario,
libro, fecha de préstamo, días solicitados y fecha de devolución; marcar en rojo los préstamos
a 48 horas o menos de su vencimiento; al menos dos vistas (obras disponibles y obras
prestadas); datos servidos por un servicio simulado con manejo de errores 400, 401, 404 y 500;
sin creación, modificación ni eliminación."

## Clarifications

### Session 2026-12-19

- Q: ¿El mock de GraphQL debe ejecutar de verdad las consultas contra el esquema o basta con
  que devuelva una respuesta fija por cada consulta? → A: Esquema ejecutable dentro del mock:
  el servicio simulado resuelve cada consulta contra el esquema publicado usando los datos
  simulados, devuelve solo los campos pedidos y responde 400 ante consultas inválidas. No hay
  servidor GraphQL real.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Consultar el catálogo de obras (Priority: P1)

Una persona que visita la web de la librería entra directamente (sin iniciar sesión) al panel
inicial y ve el catálogo completo de obras en forma de tarjetas. Cada tarjeta muestra título,
autor, ISBN, año de publicación, edición, género literario y cuántas copias están prestadas y
cuántas disponibles.

**Why this priority**: Es la puerta de entrada al sistema y el mínimo que aporta valor: saber
qué obras existen y si hay copias disponibles. Sin catálogo no hay nada que filtrar ni prestar.

**Independent Test**: Abrir la web y comprobar que aparecen las 10 obras de la demo con todos
sus datos y conteos de copias, sin pasar por ninguna pantalla de acceso.

**Acceptance Scenarios**:

1. **Given** que la persona abre la dirección de la web, **When** la página carga, **Then** ve
   directamente el panel de catálogo sin ninguna pantalla de login.
2. **Given** el catálogo de demo cargado, **When** se muestra el panel inicial, **Then**
   aparecen exactamente 10 tarjetas, una por cada obra del catálogo semilla, con título,
   autor, ISBN, año, edición y género.
3. **Given** una obra con copias prestadas, **When** se observa su tarjeta, **Then** muestra
   el número de copias prestadas y el número de copias disponibles, y su suma es igual al
   total de copias de la obra.
4. **Given** una obra sin copias disponibles, **When** se observa su tarjeta, **Then** sigue
   visible en el catálogo con la indicación "Sin copias disponibles".
5. **Given** cualquier tamaño de pantalla (móvil a escritorio grande), **When** se ve el
   catálogo, **Then** las tarjetas se reorganizan para ser legibles sin desplazamiento
   horizontal.

---

### User Story 2 - Seguimiento de préstamos con alerta de vencimiento (Priority: P1)

Una persona responsable de la librería abre la vista de préstamos y ve todos los préstamos
activos: quién tiene cada libro, los datos del libro, la fecha de préstamo, los días
solicitados y la fecha de devolución. Los préstamos que vencen en 48 horas o menos (o que ya
vencieron) aparecen destacados en rojo para darles seguimiento.

**Why this priority**: Es el objetivo central del sistema de gestión de préstamos: facilitar
el seguimiento de las devoluciones. La alerta visual en rojo es un requisito explícito.

**Independent Test**: Abrir la vista de préstamos y comprobar que cada préstamo muestra sus
datos y fechas, que la fecha de devolución es la fecha de préstamo más los días solicitados, y
que solo los préstamos a 48 horas o menos de su vencimiento aparecen en rojo.

**Acceptance Scenarios**:

1. **Given** préstamos simulados activos, **When** la persona abre la vista de préstamos,
   **Then** ve cada préstamo con nombre del usuario, título, autor, ISBN, fecha de préstamo,
   días solicitados y fecha de devolución.
2. **Given** un préstamo con fecha de préstamo 10/12/2026 y 7 días solicitados, **When** se
   muestra, **Then** su fecha de devolución es 17/12/2026.
3. **Given** un préstamo cuya fecha de devolución está a 48 horas o menos del momento
   actual, **When** se muestra, **Then** aparece destacado en rojo con la etiqueta
   "Por vencer" y el tiempo restante.
4. **Given** un préstamo cuya fecha de devolución ya pasó, **When** se muestra, **Then**
   aparece destacado en rojo con la etiqueta "Vencido".
5. **Given** un préstamo cuya fecha de devolución está a más de 48 horas, **When** se
   muestra, **Then** aparece con el estilo normal y la etiqueta "Al día".
6. **Given** la lista de préstamos, **When** se muestra, **Then** está ordenada por fecha de
   devolución, de la más próxima a la más lejana.

---

### User Story 3 - Filtrar obras por género literario (Priority: P2)

La persona elige un género literario en el catálogo y ve solo las obras de ese género (como
máximo 10), cada una con sus copias prestadas y disponibles, sus datos y la lista de usuarios
que tienen actualmente una copia prestada.

**Why this priority**: Mejora la exploración del catálogo y es un requisito funcional
explícito, pero depende de que el catálogo (P1) ya exista.

**Independent Test**: Seleccionar un género y verificar que solo aparecen obras de ese
género, con un máximo de 10, y que cada una muestra los usuarios con copias prestadas.

**Acceptance Scenarios**:

1. **Given** el catálogo cargado, **When** la persona abre el selector de género, **Then** ve
   la opción "Todos los géneros" y cada género presente en el catálogo, sin repetidos.
2. **Given** el catálogo de demo, **When** selecciona "Novela (Realismo mágico)", **Then** ve
   solo "Cien años de soledad" y "Pedro Páramo".
3. **Given** un género con más de 10 obras, **When** se selecciona, **Then** se muestran solo
   10 obras, ordenadas alfabéticamente por título, y se indica cuántas obras tiene el género
   en total.
4. **Given** una obra filtrada con copias prestadas, **When** se observa, **Then** muestra el
   nombre de cada usuario que la tiene prestada y su fecha de devolución.
5. **Given** un género seleccionado, **When** la persona comparte o recarga la dirección de
   la página, **Then** el mismo filtro sigue aplicado.
6. **Given** un filtro aplicado, **When** selecciona "Todos los géneros", **Then** vuelven a
   mostrarse las 10 obras.

---

### User Story 4 - Ver usuarios y sus libros prestados (Priority: P3)

La persona abre la vista de usuarios y ve a cada usuario con préstamos junto con los libros
que ha solicitado (título, autor, ISBN) y sus fechas de préstamo y devolución, con la misma
alerta en rojo para los préstamos por vencer o vencidos.

**Why this priority**: Es un requisito funcional ("visualización de los usuarios junto con
los libros que han solicitado"), pero la información ya es accesible por préstamo (P1); esta
vista la agrupa por persona.

**Independent Test**: Abrir la vista de usuarios y comprobar que cada usuario aparece una sola
vez con todos sus préstamos y que el total de préstamos coincide con la vista de préstamos.

**Acceptance Scenarios**:

1. **Given** préstamos simulados, **When** la persona abre la vista de usuarios, **Then** ve
   cada usuario una sola vez con la lista de sus libros prestados y las fechas de cada uno.
2. **Given** un usuario con un préstamo a 48 horas o menos de vencer, **When** se muestra,
   **Then** ese préstamo aparece en rojo, igual que en la vista de préstamos.

---

### User Story 5 - Ver el detalle de una obra (Priority: P3)

Desde una tarjeta del catálogo, la persona abre el detalle de la obra y ve todos sus datos,
sus copias prestadas y disponibles, y los préstamos activos de esa obra con usuario y fechas.

**Why this priority**: Complementa el catálogo y permite enlazar directamente a una obra,
pero no es imprescindible para el MVP.

**Independent Test**: Abrir el detalle de "1984" y comprobar sus datos y préstamos; abrir la
dirección de una obra inexistente y comprobar el mensaje de "obra no encontrada".

**Acceptance Scenarios**:

1. **Given** el catálogo, **When** la persona selecciona una tarjeta, **Then** ve el detalle
   de esa obra con todos sus datos y sus préstamos activos.
2. **Given** una dirección de detalle con un ISBN que no existe en el catálogo, **When** se
   abre, **Then** se muestra el mensaje "No encontramos esta obra" y un enlace para volver
   al catálogo.

---

### Edge Cases

- **Préstamo exactamente a 48 horas**: un préstamo cuyo vencimiento está a exactamente 48
  horas del momento actual se marca en rojo ("Por vencer"); a 48 horas y 1 minuto, no.
- **Préstamo vencido**: se marca en rojo con la etiqueta "Vencido" y no muestra tiempo
  restante negativo.
- **Sin préstamos activos**: la vista de préstamos y la de usuarios muestran "No hay
  préstamos activos" en lugar de una lista vacía.
- **Género sin obras**: si el filtro de la dirección indica un género que no existe, se
  muestra "No hay obras para este género" y la opción de ver todos los géneros.
- **Obra sin copias disponibles**: se muestra con 0 disponibles y la etiqueta "Sin copias
  disponibles"; no desaparece del catálogo.
- **Ruta inexistente**: cualquier dirección no reconocida muestra una página de "Página no
  encontrada" con enlace al catálogo.
- **Solicitud inválida (400)**: se muestra "La solicitud no es válida" y se ofrece volver
  al catálogo sin filtros.
- **No autorizado (401)**: se muestra "No tienes permiso para consultar esta información en
  este momento", sin pedir inicio de sesión, con opción de reintentar.
- **Recurso no encontrado (404)**: se muestra un mensaje de "no encontrado" específico del
  recurso (obra, préstamos) con enlace al catálogo.
- **Error del servicio (500)**: se muestra "Ocurrió un error en el servicio, inténtalo más
  tarde" con opción de reintentar.
- **Carga lenta**: mientras se obtienen los datos se muestra un indicador de carga; la
  navegación sigue disponible.
- En todos los casos de error, el menú de navegación sigue operativo y no se muestran
  detalles técnicos.

## Requirements *(mandatory)*

### Functional Requirements

**Acceso y alcance**

- **FR-001**: El sistema MUST permitir el acceso directo al panel inicial sin login ni
  registro.
- **FR-002**: El sistema MUST ofrecer únicamente consulta de información; MUST NOT ofrecer
  acciones para crear, modificar o eliminar obras, préstamos o usuarios.
- **FR-003**: El sistema MUST ofrecer una navegación persistente entre, como mínimo, la vista
  de catálogo (obras disponibles) y la vista de préstamos; además MUST ofrecer la vista de
  usuarios y el detalle de obra.

**Catálogo**

- **FR-004**: El sistema MUST mostrar el catálogo semilla de 10 obras definido en la sección
  "Catálogo semilla", cada una como tarjeta con título, autor, ISBN, año de publicación,
  edición y género literario.
- **FR-005**: Cada obra MUST mostrar su número de copias prestadas y disponibles (simulado),
  donde prestadas = préstamos activos de la obra y disponibles = total de copias − prestadas.
- **FR-006**: Una obra con 0 copias disponibles MUST seguir visible con la indicación "Sin
  copias disponibles".

**Filtrado por género**

- **FR-007**: El sistema MUST permitir filtrar las obras por género literario, ofreciendo la
  opción "Todos los géneros" y cada género distinto presente en el catálogo.
- **FR-008**: Al filtrar por un género, el sistema MUST mostrar como máximo 10 obras,
  ordenadas alfabéticamente por título, e indicar el total de obras del género cuando
  supere 10.
- **FR-009**: Cada obra listada en el filtro MUST mostrar copias prestadas y disponibles,
  título, autor, ISBN y los nombres de los usuarios que tienen copias prestadas actualmente,
  con la fecha de devolución de cada préstamo.
- **FR-010**: El género seleccionado MUST conservarse en la dirección de la página para que
  recargar, compartir el enlace o usar atrás/adelante mantenga el filtro.

**Préstamos y seguimiento**

- **FR-011**: El sistema MUST mostrar todos los préstamos activos con: nombre del usuario,
  título, autor e ISBN del libro, fecha de préstamo, cantidad de días solicitados y fecha
  de devolución.
- **FR-012**: La fecha de devolución MUST ser igual a la fecha de préstamo más la cantidad
  de días solicitados.
- **FR-013**: El sistema MUST clasificar cada préstamo, respecto al momento actual, como
  "Al día" (vence en más de 48 horas), "Por vencer" (vence en 48 horas o menos y aún no ha
  vencido) o "Vencido" (la fecha de devolución ya pasó).
- **FR-014**: Los préstamos "Por vencer" y "Vencido" MUST destacarse en color rojo y además
  mostrar su etiqueta de estado en texto, para no depender solo del color.
- **FR-015**: Los préstamos "Por vencer" MUST mostrar el tiempo restante (en días y horas o
  en horas).
- **FR-016**: La lista de préstamos MUST ordenarse por fecha de devolución ascendente.
- **FR-017**: El sistema MUST mostrar una vista de usuarios en la que cada usuario con
  préstamos aparece una sola vez con sus libros prestados (título, autor, ISBN) y las fechas
  de préstamo y devolución, aplicando la misma alerta de FR-014.
- **FR-018**: El detalle de una obra MUST mostrar todos sus datos, sus copias prestadas y
  disponibles y sus préstamos activos con usuario y fechas.

**Datos simulados**

- **FR-019**: Los préstamos y usuarios MUST ser simulados y consistentes con los conteos de
  copias de cada obra.
- **FR-020**: Las fechas de los préstamos simulados MUST calcularse relativas a la fecha
  actual, de modo que en cualquier momento la demo incluya al menos un préstamo "Al día",
  uno "Por vencer" y uno "Vencido".
- **FR-021**: Los datos MUST obtenerse de un servicio de datos simulado (sin servidor real)
  accesible por los dos estilos de comunicación exigidos por el proyecto (REST y GraphQL),
  según la constitución.
- **FR-021a**: La parte GraphQL del servicio simulado MUST resolver cada consulta contra el
  esquema publicado del contrato usando los datos simulados: devuelve únicamente los campos
  solicitados y responde con error 400 cuando la consulta no es válida para el esquema
  (campo inexistente, sintaxis incorrecta u operación desconocida).

**Estados y errores**

- **FR-022**: Cada vista que obtiene datos MUST mostrar estados de carga, vacío, éxito y
  error.
- **FR-023**: Ante respuestas 400, 401, 404 y 500 del servicio, el sistema MUST mostrar el
  mensaje en español definido en "Edge Cases", sin detalles técnicos, y MUST mantener la
  navegación disponible.
- **FR-024**: Los errores 401 y 500 MUST ofrecer una acción "Reintentar"; los errores 400 y
  404 MUST ofrecer un enlace para volver al catálogo.
- **FR-025**: Cualquier dirección no reconocida MUST mostrar una página "Página no
  encontrada" con enlace al catálogo.

**Presentación**

- **FR-026**: La interfaz MUST adaptarse a pantallas desde móviles pequeños hasta escritorios
  grandes, usando la paleta de colores del proyecto, con el rojo reservado a la alerta de
  vencimiento.
- **FR-027**: Las fechas MUST mostrarse en formato dd/mm/aaaa y los textos de la interfaz
  en español.

### Catálogo semilla

| # | Título | Autor | ISBN | Año | Edición | Género literario |
|---|--------|-------|------|-----|---------|------------------|
| 1 | Cien años de soledad | Gabriel García Márquez | 978-84-204-7183-9 | 2017 | Alfaguara (Edición Conmemorativa RAE y ASALE) | Novela (Realismo mágico) |
| 2 | Crimen y castigo | Fiódor Dostoyevski | 978-84-206-6565-8 | 2012 | Alianza Editorial (Bibliotecas de Autor) | Novela (Realismo psicológico) |
| 3 | 1984 | George Orwell | 978-987-566-928-4 | 2013 | Debolsillo (Colección Contemporánea) | Novela (Ciencia ficción distópica) |
| 4 | Odisea | Homero | 978-84-376-0640-8 | 2006 | Ediciones Cátedra (Letras Universales) | Poesía épica |
| 5 | Orgullo y prejuicio | Jane Austen | 978-84-9181-608-9 | 2019 | Alianza Editorial (Biblioteca Austen) | Novela (Romance / Costumbrismo) |
| 6 | La metamorfosis | Franz Kafka | 978-84-206-5136-1 | 2011 | Alianza Editorial (Bibliotecas de Autor) | Novela corta (Ficción absurda) |
| 7 | El Principito | Antoine de Saint-Exupéry | 978-84-7888-719-4 | 2001 | Salamandra Infantil y Juvenil | Novela corta (Fábula / Literatura infantil) |
| 8 | Fahrenheit 451 | Ray Bradbury | 978-84-9793-005-5 | 2009 | Debolsillo | Novela (Ciencia ficción distópica) |
| 9 | Rayuela | Julio Cortázar | 978-84-204-1470-6 | 2013 | Alfaguara (Edición Especial Conmemorativa) | Novela (Antinovela / Surrealismo) |
| 10 | Pedro Páramo | Juan Rulfo | 978-84-376-0418-3 | 2005 | Ediciones Cátedra (Letras Hispánicas) | Novela (Realismo mágico) |

### Key Entities *(include if feature involves data)*

- **Obra (Libro)**: Una obra del catálogo. Atributos: título, autor, ISBN (identificador
  único), año de publicación, edición, género literario y total de copias (simulado). Copias
  prestadas y disponibles se derivan de sus préstamos activos.
- **Género literario**: La etiqueta de género de una obra tal como está registrada (p. ej.,
  "Novela (Realismo mágico)"). Agrupa obras para el filtrado.
- **Usuario**: Persona que tiene libros en préstamo (simulado). Atributos: identificador y
  nombre. Puede tener varios préstamos.
- **Préstamo**: Relación entre un usuario y una copia de una obra. Atributos: usuario, obra,
  fecha de préstamo, días solicitados, fecha de devolución (derivada) y estado de
  vencimiento (derivado: Al día, Por vencer, Vencido).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Una persona llega del enlace de la web al catálogo completo en un solo paso, sin
  pantallas intermedias de acceso.
- **SC-002**: El 100% de los préstamos que vencen en 48 horas o menos, o ya vencidos, aparecen
  en rojo con su etiqueta, y ningún préstamo con más de 48 horas restantes aparece en rojo.
- **SC-003**: Una persona identifica los préstamos que requieren seguimiento en menos de 10
  segundos tras abrir la vista de préstamos.
- **SC-004**: Una persona encuentra las obras de un género concreto en 2 interacciones o
  menos desde el panel inicial.
- **SC-005**: El 100% de las fechas de devolución mostradas coinciden con fecha de préstamo +
  días solicitados, y en el 100% de las obras prestadas + disponibles = total de copias.
- **SC-006**: Las vistas son legibles y utilizables sin desplazamiento horizontal en
  pantallas desde 320 px de ancho hasta escritorios de 1536 px o más.
- **SC-007**: Ante cada uno de los errores 400, 401, 404 y 500, la persona ve un mensaje
  comprensible y puede seguir navegando sin recargar la página en el 100% de los casos.
- **SC-008**: El contenido principal de cada vista se muestra en menos de 2 segundos en una
  conexión de banda ancha habitual.

## Assumptions

- **Usuarios objetivo**: visitantes y personal de la librería que solo consultan
  información; no hay roles ni permisos diferenciados.
- **Filtrado por género**: se filtra por la etiqueta de género completa tal como está
  registrada (p. ej., "Novela (Realismo mágico)" y "Novela (Ciencia ficción distópica)" son
  géneros distintos). Con la demo hay 8 géneros distintos, por lo que el tope de 10 por
  género no se alcanza con los datos actuales, pero el sistema lo respeta.
- **Préstamos vencidos**: además de los que están a 48 horas o menos, los préstamos ya
  vencidos también se marcan en rojo, porque requieren aún más seguimiento.
- **Momento de referencia**: el cálculo de "Por vencer" y "Vencido" usa la fecha y hora
  actuales del dispositivo de la persona, en su zona horaria local; la fecha de devolución
  vence al final de ese día (23:59).
- **Datos simulados**: cada obra tiene entre 1 y 5 copias totales; los nombres de usuario son
  ficticios; los préstamos simulados abarcan varias obras y al menos una obra queda sin
  copias disponibles para demostrar ese estado.
- **"Obras disponibles" en el panel inicial**: se interpreta como el catálogo completo con
  su disponibilidad, no solo las obras con copias libres.
- **Préstamos activos**: solo se muestran préstamos no devueltos; no hay historial de
  préstamos devueltos en este alcance.
- **Dependencias**: el servicio de datos simulado debe exponer catálogo, préstamos y usuarios
  y poder simular los errores 400, 401, 404 y 500 para pruebas y demostración. Es simulado
  también en la web publicada: no existe ningún backend real, ni REST ni GraphQL.
- **Fuera de alcance**: login, CRUD de obras/préstamos/usuarios, reservas, notificaciones por
  correo, historial y búsqueda por texto libre.
