# LecturaParaTodos Constitution

## Core Principles

### I. Solo Lectura y Acceso Abierto

- La aplicación MUST permitir el acceso directo a la página principal sin login, registro
  ni ninguna forma de autenticación de usuario final.
- La aplicación MUST limitarse a operaciones de lectura (listar, filtrar, visualizar
  detalle). MUST NOT existir en la UI ni en los contratos mock operaciones de creación,
  modificación o eliminación.
- Los datos MUST provenir de un conjunto precargado (catálogo semilla y préstamos
  simulados) servido por el backend mock; la UI MUST NOT mutar ese conjunto.

**Rationale**: El alcance del producto es una demo de consulta del catálogo y del
seguimiento de préstamos. Excluir autenticación y CRUD elimina superficie de error y
mantiene el foco en visualización, filtrado y seguimiento.

### II. Backend Mock con Contratos REST y GraphQL

- Todo backend MUST ser de tipo mock; MUST NOT existir servidor ni base de datos reales.
- El frontend MUST consumir datos mediante **ambos** protocolos: REST y GraphQL. Cada
  feature MUST documentar qué recursos se exponen por cada protocolo.
- Cada endpoint REST y cada query GraphQL MUST tener un contrato documentado (forma de la
  respuesta, códigos de estado, errores) antes de implementarse en la UI.
- El mock SHOULD interceptar peticiones a nivel de red (p. ej., MSW) para que el mismo
  mock sirva al navegador, a Vitest y a Cypress sin código condicional en la aplicación.
- El acceso a datos MUST estar aislado en una capa de servicios/clientes; los componentes
  MUST NOT llamar a `fetch` ni a clientes GraphQL directamente.

**Rationale**: Ejercitar REST y GraphQL contra contratos estables permite sustituir el mock
por un backend real en el futuro sin reescribir componentes, y hace los tests deterministas.

### III. Calidad Verificada por Pruebas (NO NEGOCIABLE)

- Las pruebas unitarias y de componentes MUST escribirse con **Vitest** y **React Testing
  Library**; las pruebas end to end MUST escribirse con **Cypress**.
- La cobertura global de pruebas unitarias MUST ser **≥ 90%** en sentencias, ramas,
  funciones y líneas, configurada como umbral (`thresholds`) en Vitest para que el
  comando falle por debajo de ese valor.
- La cobertura global de pruebas end to end MUST ser **> 50%**, medida con
  instrumentación de código en Cypress y reportada en cada ejecución de CI.
- Toda historia de usuario MUST tener al menos un test que valide su escenario principal
  y sus casos de error antes de considerarse terminada.
- Los tests MUST consultar el DOM por rol, etiqueta o texto accesible (prácticas de RTL);
  `data-testid` solo se permite cuando no exista una alternativa accesible.

**Rationale**: Los umbrales de cobertura son requisitos del producto y condición del
despliegue; hacerlos automáticos y bloqueantes evita regresiones silenciosas.

### IV. Manejo Explícito de Errores y Casos Límite

- El backend mock MUST poder simular respuestas **400, 401, 404 y 500** tanto en REST como
  en GraphQL (errores HTTP y/o el arreglo `errors` de GraphQL).
- La UI MUST mostrar para cada uno de esos códigos un estado comprensible para el usuario
  (mensaje en español, sin trazas técnicas) y MUST mantener la navegación operativa.
- Cada vista que consuma datos MUST manejar explícitamente los estados: cargando, vacío,
  éxito y error.
- Los casos límite MUST cubrirse con pruebas: listas vacías, géneros sin libros, límite de
  10 libros por género, fechas de vencimiento en el borde de las 48 horas y préstamos
  ya vencidos.

**Rationale**: Un sistema de solo lectura falla principalmente por datos ausentes o
respuestas erróneas; tratarlos como primera clase garantiza una experiencia robusta.

### V. Mobile-First e Identidad Visual

- Los estilos MUST escribirse con **Tailwind CSS** bajo enfoque mobile-first: estilos base
  para móvil y adaptaciones progresivas en los **5 cortes** de Tailwind (`sm`, `md`, `lg`,
  `xl`, `2xl`).
- La interfaz MUST usar la paleta oficial definida en el bloque `@theme` de la hoja de
  estilos principal; MUST NOT introducirse colores de marca fuera de ella:

  ```css
  @import "tailwindcss";

  @theme {
    --color-tostado: #D2B48C;
    --color-miel: #D29340;
    --color-ocre: #CC7722;
    --color-ocre-tierra: #B9935A;
    --color-cafe: #6F4E37;
    --color-marron: #7B3F00;
    --color-espresso: #5C4033;
  }
  ```

- La única excepción de color permitida es el **rojo de alerta** usado para señalar
  préstamos próximos a vencer; MUST acompañarse de un indicador no cromático (texto o
  icono) para no depender solo del color.
- Las combinaciones de texto/fondo SHOULD cumplir contraste WCAG AA.

**Rationale**: Una identidad visual consistente y una UI usable en cualquier pantalla son
requisitos no funcionales explícitos del producto.

### VI. Navegación y Estado Predecibles

- La navegación MUST implementarse con **React Router**, con al menos dos vistas
  enrutables (p. ej., catálogo de obras disponibles y préstamos con fechas de
  seguimiento) y una ruta de "no encontrado" (404 de cliente).
- El estado compartido de la aplicación (filtros, datos cargados, estado de peticiones)
  MUST gestionarse con **Zustand**; el estado puramente local de un componente SHOULD
  permanecer en el componente.
- Los stores de Zustand MUST ser pequeños, por dominio, y testeables de forma aislada; los
  componentes MUST suscribirse con selectores para evitar renders innecesarios.
- El filtro activo SHOULD reflejarse en la URL (query params) para permitir enlaces
  directos y navegación con atrás/adelante.

**Rationale**: Rutas y estado explícitos hacen la navegación fluida, reproducible en tests
E2E y fácil de razonar.

### VII. Simplicidad y Alcance Acotado

- Toda dependencia adicional a las del stack obligatorio MUST justificarse en el plan de
  la feature.
- MUST NOT implementarse funcionalidades fuera del alcance definido (YAGNI); las ideas
  futuras se registran como trabajo diferido.
- La lógica de dominio (cálculo de fechas de devolución, días restantes, alerta de 48 h,
  copias disponibles/prestadas) MUST vivir en funciones puras separadas de la UI.

**Rationale**: Un proyecto pequeño y enfocado es más fácil de probar al ≥ 90% y de
mantener.

## Restricciones Tecnológicas

- **Lenguajes y UI**: HTML, CSS, JavaScript y React. Estilos con Tailwind CSS (v4, con
  configuración vía `@theme`).
- **Herramienta de build**: SHOULD usarse Vite por su integración nativa con Vitest.
- **Enrutamiento y estado**: React Router y Zustand (obligatorios).
- **Comunicación**: REST y GraphQL contra backend mock (obligatorio usar ambos).
- **Pruebas**: Vitest + React Testing Library (unitarias/componentes) y Cypress (E2E).
- **Idioma**: textos visibles de la interfaz en español.
- **Datos semilla**: el catálogo inicial de obras definido en la especificación es la
  fuente de verdad de la demo; los números de copias y los usuarios con préstamos son
  simulados.
- **Repositorio**: https://github.com/CarlosJRF/LecturaParaTodos (público).

## Flujo de Desarrollo y Quality Gates

- La integración y el despliegue MUST automatizarse con **GitHub Actions** sobre el
  repositorio público.
- El pipeline MUST ejecutar, como mínimo y en este orden: instalación, lint, pruebas
  unitarias con cobertura, build y pruebas E2E con cobertura.
- **Quality gate bloqueante**: el job de despliegue MUST depender de que las pruebas
  unitarias pasen y la cobertura unitaria sea **≥ 90%**. Si alguna de las dos condiciones
  falla, el despliegue MUST NOT ejecutarse.
- La cobertura E2E MUST reportarse en el pipeline y MUST ser > 50% para aceptar la
  integración en la rama principal.
- Los cambios SHOULD integrarse mediante pull requests con el pipeline en verde; MUST NOT
  desactivarse ni reducirse un umbral de cobertura para hacer pasar un cambio.
- Cada feature MUST seguir el flujo Spec Kit: especificación → plan → tareas →
  implementación, verificando el cumplimiento de esta constitución en el plan.

## Governance

- Esta constitución prevalece sobre cualquier otra práctica o convención del proyecto. En
  caso de conflicto entre un plan o especificación y esta constitución, prevalece la
  constitución, salvo enmienda formal.
- **Enmiendas**: toda enmienda MUST documentarse en este archivo con su informe de
  impacto, incrementar la versión y actualizar la fecha de última enmienda.
- **Versionado** (semántico):
  - MAJOR: eliminación o redefinición incompatible de principios o de gobernanza.
  - MINOR: nuevo principio o sección, o ampliación material de una guía.
  - PATCH: aclaraciones, redacción y correcciones sin cambio semántico.
- **Cumplimiento**: cada plan de implementación MUST incluir una verificación explícita
  ("Constitution Check") contra estos principios; toda complejidad o excepción MUST
  justificarse por escrito. Las revisiones de pull requests MUST verificar el
  cumplimiento, en especial los umbrales de cobertura y el alcance de solo lectura.

**Version**: 1.0.0 | **Ratified**: 2026-12-18 | **Last Amended**: 2026-12-18
