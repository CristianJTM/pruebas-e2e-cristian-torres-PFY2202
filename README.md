# ✈️ Agencia de Viajes — PFY2202

SPA de agencia de viajes para la actividad formativa de la **Semana 7** de
**Desarrollo Frontend II (PFY2202)**.

La aplicación nace en la Semana 5 y conserva las pruebas unitarias de la
Semana 6. Esta entrega agrega **pruebas E2E con Cypress** sobre los flujos
principales, sin modificar la lógica de negocio.

La aplicación consume **dos APIs simuladas con MSW** al mismo tiempo:

- **REST** (`GET /api/destinos`) → lista de destinos con país y actividades.
- **GraphQL** (`query DetalleDestino` + `mutation CrearReserva`) → vuelos,
  hoteles y confirmación de la reserva.

Al seleccionar un destino se muestran sus vuelos y hoteles, con estados de
carga, error y datos vacíos. El usuario puede **agregarlos a una reserva**
(carrito), ajustar pasajeros/noches y confirmar el checkout contra el mock
GraphQL.

> La app se ejecuta en local con MSW; no requiere un backend real.

---

## 🧰 Stack

| Tecnología | Uso |
|---|---|
| React 18.3.1 | UI basada en componentes funcionales y hooks |
| Vite 5 | Dev server y build |
| React Router 7 | Ruteo (`react-router`, no `react-router-dom`) |
| MSW 2.x | Mock de REST y GraphQL en el mismo service worker |
| Apollo Client 3 | GraphQL (`useQuery` y `useMutation`) |
| Tailwind CSS 3 | Estilos (PostCSS) |
| Cypress 16 | Pruebas E2E contra el dev server con MSW activo |
| `@testing-library/cypress` | Selectores por rol, texto y label en los specs E2E |
| `start-server-and-test` | Levanta Vite, espera el puerto 5173 y ejecuta Cypress |
| ESLint 9 | Reglas de calidad y hooks de React (`npm run lint`) |
| Prettier 3 | Formato consistente (`npm run format:check`) |

---

## ✨ Funcionalidades

- **Home**: grilla responsive de destinos cargada desde la API REST.
- **Detalle**: vuelos y hoteles del destino desde GraphQL, con la fecha del
  vuelo y el período de disponibilidad del hotel.
- **Reserva/carrito**: agrega vuelos y hoteles disponibles, ajusta la cantidad
  (pasajeros/noches), ve subtotales y total, y quita ítems.
- **Checkout validado**: nombre, email y fecha de viaje; estado de carga y
  manejo de error.
- **Confirmación**: mutación GraphQL `CrearReserva` que devuelve un código
  (`RSV-…`) y el total recalculado en el mock.
- **Persistencia**: el carrito sobrevive al refresh vía `localStorage`.
- **Navbar persistente** con contador de destinos y badge de la reserva
  (contextos compartidos).
- **Estados de UI**: `LoadingSpinner` mientras carga, `ErrorMessage` con botón
  de reintento (REST) y mensaje amigable si no hay vuelos/hoteles.
- **Ruteo SPA** con `Link`/`NavLink` (sin recargas de página).
- **404** para rutas inexistentes.

---

## 📁 Estructura

```text
cypress/
├─ e2e/
│  ├─ 01-navegacion.cy.js      # Home → detalle → 404 → vuelta
│  ├─ 02-reserva.cy.js         # agregar vuelo + hotel → badge → carrito
│  ├─ 03-checkout.cy.js        # formulario válido → RSV-… → carrito vacío
│  ├─ 04-manejo-errores.cy.js  # error@test.com, slug inválido, ?fail=500
│  └─ 05-carrito.cy.js         # cantidades, quitar ítem y persistencia
├─ support/
│  ├─ commands.js              # comandos reutilizables de los flujos
│  ├─ e2e.js                   # add-commands de Testing Library
│  └─ fechas.js                # fecha futura dinámica para el checkout
cypress.config.js              # baseUrl, viewport, timeouts y aislamiento

src/
├─ mocks/
│  ├─ catalogo.js         # FUENTE ÚNICA: destinos + vuelos + hoteles
│  ├─ handlers.js         # handlers REST, query y mutation GraphQL
│  └─ browser.js          # setupWorker(...handlers)
├─ lib/
│  ├─ api.js              # API_BASE, ApiError, pedirJson()
│  ├─ apolloClient.js     # ApolloClient -> <BASE_URL>graphql
│  ├─ formato.js          # helpers de precio y fecha
│  ├─ limites.js          # CANTIDAD_MIN / CANTIDAD_MAX compartidos
│  └─ validarCheckout.js  # reglas del formulario de checkout (puras)
├─ context/
│  ├─ DestinosContext.jsx # consulta REST compartida (Navbar + Home)
│  └─ ReservaContext.jsx  # carrito global (useReducer + localStorage)
├─ pages/
│  ├─ Home.jsx
│  ├─ DetalleDestino.jsx
│  ├─ Carrito.jsx
│  └─ NotFound.jsx
├─ components/
│  ├─ layout/
│  │  ├─ AppLayout.jsx
│  │  └─ Navbar.jsx
│  └─ ui/
│     ├─ LoadingSpinner.jsx
│     ├─ ErrorMessage.jsx
│     ├─ AvailabilityBadge.jsx
│     ├─ ReserveButton.jsx
│     ├─ DestinoCard.jsx
│     ├─ VueloCard.jsx
│     ├─ HotelCard.jsx
│     ├─ CantidadControl.jsx
│     ├─ ResumenReserva.jsx
│     └─ ReservaExitosa.jsx
├─ hooks/
│  └─ useDestinos.js       # fetch REST + loading/error/retry + AbortController
├─ App.jsx                # ApolloProvider + BrowserRouter + Routes
└─ main.jsx               # enableMocking() antes del render
```

---

## 🗺️ Rutas

| Ruta | Componente | Datos |
|---|---|---|
| `/` | `Home` | REST (`GET /api/destinos`) |
| `/destino/:slug` | `DetalleDestino` | GraphQL (`DetalleDestino`) |
| `/carrito` | `Carrito` | Estado global + GraphQL (`CrearReserva`) |
| `*` | `NotFound` | — |

---

## 🔌 Contrato de los mocks

### REST — `GET /api/destinos`

- `delay(1000)`.
- **200** → array de destinos: `{ slug, nombre, pais, emoji, descripcion, actividades[] }`.
- **500** → `{ error: 'Error del servidor' }` si se agrega `?fail=500`.

**Cómo probar el error REST:** abre `/?fail=500` (en local
`http://localhost:5173/?fail=500`). Home muestra `ErrorMessage` con el botón
**Reintentar**. Mientras el parámetro siga en la URL el reintento volverá a
fallar: es intencional, para demostrar el estado de error.

### GraphQL — `POST /graphql`

```graphql
type Vuelo {
  id: ID!
  aerolinea: String!
  origen: String!
  destino: String!
  precio: Float!
  fecha: String!
  disponible: Boolean!
}

type Hotel {
  id: ID!
  nombre: String!
  categoria: String!
  precioNoche: Float!
  disponibleDesde: String!
  disponibleHasta: String!
  disponible: Boolean!
}

type ReservaItem {
  id: ID!
  tipo: String!
  titulo: String!
  cantidad: Int!
  precio: Float!
}

type Reserva {
  codigo: String!
  estado: String!
  total: Float!
  cliente: String!
  email: String!
  fechaViaje: String
  creadaEn: String!
  items: [ReservaItem!]!
}

input ReservaItemInput {
  id: ID!
  tipo: String!
  titulo: String!
  cantidad: Int!
  precio: Float!
}

input CrearReservaInput {
  cliente: String!
  email: String!
  fechaViaje: String
  items: [ReservaItemInput!]!
}

type Query {
  vuelos(slug: String!): [Vuelo!]!
  hoteles(slug: String!): [Hotel!]!
}

type Mutation {
  crearReserva(input: CrearReservaInput!): Reserva!
}
```

Query consumida por Apollo:

```graphql
query DetalleDestino($slug: String!) {
  vuelos(slug: $slug) {
    id aerolinea origen destino precio fecha disponible
  }
  hoteles(slug: $slug) {
    id nombre categoria precioNoche disponibleDesde disponibleHasta disponible
  }
}
```

Mutation consumida por Apollo:

```graphql
mutation CrearReserva($input: CrearReservaInput!) {
  crearReserva(input: $input) {
    codigo
    estado
    total
    cliente
    email
    fechaViaje
    creadaEn
    items { id tipo titulo cantidad precio }
  }
}
```

- `delay(1000)` en los handlers.
- Slug inexistente → respuesta con `errors` (HTTP 200, **no** HTTP 404).
- Los **vuelos** traen `fecha` (día del vuelo) y los **hoteles** traen
  `disponibleDesde`/`disponibleHasta`, un período de disponibilidad que la
  tarjeta muestra formateado (p. ej. “Disponibilidad: 1 dic 2026 – 15 ene 2027”).
- La mutación toma **título, tipo y precio del catálogo** (`getItemCatalogo`) y
  recalcula el total en el mock: no confía en precios ni total enviados por el
  cliente. Un `id` inexistente devuelve `errors`.
- Cantidades válidas: 1–30 (misma constante en carrito, control y mock:
  `src/lib/limites.js`).
- Trigger de error determinista: usar `error@test.com` como email devuelve
  `errors` para probar el estado de error de la UI.

> `catalogo.js` es la **única fuente de datos**. El handler REST elimina
> `vuelos`/`hoteles`, y el handler GraphQL los lee del mismo destino, por lo que
> un slug nunca queda desincronizado.

> **Datos vacíos:** si un destino no tuviera vuelos u hoteles, `DetalleDestino`
> muestra un mensaje amigable en lugar de una grilla vacía
> (`src/pages/DetalleDestino.jsx`). El catálogo actual trae 3 vuelos y 3 hoteles
> por destino, así que ese estado se verifica en código, no con los datos de
> ejemplo.

---

## 🛒 Reserva / carrito

1. En `/destino/:slug`, cada vuelo/hotel **disponible** muestra
   **“+ Agregar a la reserva”**; si ya está, el botón indica **“✓ En la reserva”**
   y vuelve a quitarlo. Los ítems **agotados** quedan deshabilitados.
2. El **Navbar** muestra `🛒 Reserva` con un badge que refleja la cantidad de
   ítems distintos.
3. En `/carrito`:
   - se listan los ítems agrupados en vuelos y hoteles;
   - `CantidadControl` ajusta **pasajeros** (vuelo) o **noches** (hotel), entre
     1 y 30;
   - se muestran subtotales por línea y el **total**;
   - se pueden quitar ítems individuales o vaciar la reserva.
4. El **checkout** valida nombre (mín. 3), email y fecha de viaje (hoy o
   posterior) antes de enviar.
5. Al confirmar se ejecuta la mutación `CrearReserva`. Si responde bien:
   - se muestra el **código de reserva** y el total;
   - el carrito se vacía **solo en ese caso**.
   Si falla, se muestra `ErrorMessage` y **los ítems se conservan**.
6. El carrito se persiste en `localStorage` (clave `viajes:reserva:v1`), por lo
   que sobrevive a un refresh. La lectura usa `try/catch` y valida la forma de
   los ítems.

**Estado:** `ReservaContext.jsx` usa `useReducer` con las acciones `AGREGAR`,
`QUITAR`, `CAMBIAR_CANTIDAD` y `VACIAR`, y expone `items`, `total`,
`cantidadItems`, `agregar`, `quitar`, `cambiarCantidad`, `vaciar` y
`estaEnReserva`.

---

## 🚀 Ejecutar en local

```bash
npm install
npx msw init ./public --save   # genera public/mockServiceWorker.js
npm run dev
```

Abrir http://localhost:5173/ (el mock se activa automáticamente en desarrollo).

### Scripts

| Script | Descripción |
|---|---|
| `npm run dev` | Dev server con mock activo |
| `npm run dev:e2e` | Dev server en el puerto 5173 con `--strictPort`, para Cypress |
| `npm run build` | Build normal (mock desactivado) |
| `npm run preview` | Previsualiza el build normal |
| `npm test` | Ejecuta la suite de tests una vez (`vitest run`) |
| `npm run test:watch` | Tests en modo interactivo (`vitest`) |
| `npm run test:coverage` | Tests + reporte de cobertura en `coverage/` |
| `npm run lint` | ESLint sobre `src/`, `cypress/` y configuración |
| `npm run lint:fix` | ESLint con correcciones automáticas |
| `npm run format` | Prettier escribe el formato en todo el proyecto |
| `npm run format:check` | Verifica el formato sin modificar archivos |
| `npm run cy:open` | Abre Cypress en modo interactivo |
| `npm run cy:run` | Ejecuta Cypress headless contra un server ya levantado |
| `npm run e2e` | Todo-en-uno: levanta Vite, espera 5173, corre Cypress y apaga el server |

---

## ✅ Pruebas en navegadores

Verificación **asistida** sobre el **build de producción**
(`npm run build` + `npm run preview`), navegando por las rutas de la SPA.

| Navegador | Versión probada | Resultado |
|---|---|---|
| Chrome | 158.0.8127.37 | 12/12 escenarios ✅, consola sin errores de la app |
| Edge | 158.0.4370.45 | 12/12 escenarios ✅, consola sin errores de la app |
| Firefox | 159.0 (Playwright) | 12/12 escenarios ✅, consola sin errores de la app |

### Matriz de escenarios

| # | Escenario | Chrome | Edge | Firefox |
|---|---|---|---|---|
| 1 | Home muestra los 4 destinos (REST) | ✅ | ✅ | ✅ |
| 2 | `/destino/paris` muestra 3 vuelos + 3 hoteles (GraphQL) | ✅ | ✅ | ✅ |
| 3 | Slug inexistente → error GraphQL | ✅ | ✅ | ✅ |
| 4 | `/?fail=500` → error REST y botón Reintentar | ✅ | ✅ | ✅ |
| 5 | Ruta inválida → página 404 | ✅ | ✅ | ✅ |
| 6 | Agregar vuelo y hotel → badge del Navbar en 2 | ✅ | ✅ | ✅ |
| 7 | Carrito: 2 ítems y total $1.240.000 | ✅ | ✅ | ✅ |
| 8 | Refresh → carrito y total persisten (localStorage) | ✅ | ✅ | ✅ |
| 9 | Checkout válido → código `RSV-…`, total y carrito vaciado | ✅ | ✅ | ✅ |
| 10 | Email `error@test.com` → error visible y carrito conservado | ✅ | ✅ | ✅ |
| 11 | Submit inválido → errores inline (nombre, email, fecha) | ✅ | ✅ | ✅ |
| 12 | Deep links (`/carrito`, `/destino/:slug`) | ✅ | ✅ | ✅ |

### Cómo reproducir

```bash
npm run build
npm run preview   # http://localhost:4173/
```

1. Abre `http://localhost:4173/` y espera ~1 s: aparecen los 4 destinos (REST).
2. Entra a `/destino/paris` y espera ~1 s: 3 vuelos y 3 hoteles (GraphQL).
3. Abre `/destino/no-existe`: `ErrorMessage` de GraphQL (HTTP 200 con `errors`).
4. Abre `/?fail=500`: `ErrorMessage` de REST con botón **Reintentar**.
5. Abre una ruta inválida: página 404 con link de vuelta.
6. Agrega un vuelo y un hotel: el badge del Navbar queda en 2.
7. Entra a `/carrito`: 2 ítems con subtotales y total.
8. Recarga `/carrito`: los ítems persisten vía `localStorage`.
9. Confirma con datos válidos: código `RSV-…`, total y carrito vaciado.
10. Confirma con `error@test.com`: error visible y los ítems se conservan.
11. Envía el formulario vacío: errores inline en nombre, email y fecha.
12. Abre directo `/carrito` y `/destino/paris`: las rutas resuelven en la SPA.

Repite la matriz en escritorio y en vista móvil (DevTools, 375 px) para validar
el layout responsive.

---

## 🧪 Pruebas unitarias

Esta entrega agrega una capa de **pruebas unitarias con Vitest + React Testing
Library** sobre el código de la Semana 5, mockeando el backend con **MSW**.

> **Vitest ≡ Jest.** Se usa Vitest como equivalente técnico de Jest: comparte
> la misma API (`describe`, `it`, `expect`, y `vi.fn` ≡ `jest.fn`) y es la
> alternativa estándar recomendada por Vite para evitar los conflictos de ESM
> de `babel-jest`. El requisito de la pauta se cumple en su espíritu.

### Cómo correr los tests

| Comando | Qué hace |
|---|---|
| `npm test` | Ejecuta la suite una vez (`vitest run`) |
| `npm run test:watch` | Modo interactivo; re-ejecuta al guardar (`vitest`) |
| `npm run test:coverage` | Ejecuta la suite y genera el reporte de cobertura |

El reporte se genera en **`coverage/`**. Abre **`coverage/index.html`** en el
navegador para ver el detalle archivo por archivo. La carpeta `coverage/` está
en `.gitignore` (no se versiona).

### Resultado de cobertura

`npm run test:coverage` → **99 tests en 20 archivos, todos en verde.**

| Métrica | Resultado real | Mínimo exigido |
|---|---|---|
| **Statements** | **99.81 %** | 90 % |
| **Branches** | **97.50 %** | 90 % |
| **Functions** | **98.33 %** | 90 % |
| **Lines** | **99.81 %** | 90 % |

`vitest.config.js` fija `coverage.thresholds` en **90 %** para las cuatro
métricas: si la cobertura baja del umbral, `npm run test:coverage` falla.

Reporte completo generado por Vitest (Stmts / Branch / Funcs / Lines):

| Archivo | % Stmts | % Branch | % Funcs | % Lines |
|---|---|---|---|---|
| `src/App.jsx` | 100 | 100 | 100 | 100 |
| `src/components/layout/AppLayout.jsx` | 100 | 100 | 100 | 100 |
| `src/components/layout/Navbar.jsx` | 100 | 100 | 100 | 100 |
| `src/components/ui/AvailabilityBadge.jsx` | 100 | 100 | 100 | 100 |
| `src/components/ui/CantidadControl.jsx` | 100 | 100 | 100 | 100 |
| `src/components/ui/DestinoCard.jsx` | 100 | 100 | 100 | 100 |
| `src/components/ui/ErrorMessage.jsx` | 100 | 100 | 100 | 100 |
| `src/components/ui/HotelCard.jsx` | 100 | 100 | 100 | 100 |
| `src/components/ui/LoadingSpinner.jsx` | 100 | 100 | 100 | 100 |
| `src/components/ui/ReservaExitosa.jsx` | 100 | 100 | 100 | 100 |
| `src/components/ui/ReserveButton.jsx` | 100 | 100 | 100 | 100 |
| `src/components/ui/ResumenReserva.jsx` | 100 | 100 | 100 | 100 |
| `src/components/ui/VueloCard.jsx` | 100 | 100 | 100 | 100 |
| `src/context/DestinosContext.jsx` | 100 | 100 | 100 | 100 |
| `src/context/ReservaContext.jsx` | 97.80 | 90.24 | 100 | 97.80 |
| `src/hooks/useDestinos.js` | 100 | 93.33 | 100 | 100 |
| `src/lib/api.js` | 100 | 100 | 100 | 100 |
| `src/lib/apolloClient.js` | 100 | 100 | 100 | 100 |
| `src/lib/formato.js` | 100 | 100 | 100 | 100 |
| `src/lib/limites.js` | 100 | 100 | 100 | 100 |
| `src/lib/validarCheckout.js` | 100 | 100 | 100 | 100 |
| `src/pages/Carrito.jsx` | 100 | 98.07 | 91.66 | 100 |
| `src/pages/DetalleDestino.jsx` | 100 | 100 | 100 | 100 |
| `src/pages/Home.jsx` | 100 | 100 | 100 | 100 |
| `src/pages/NotFound.jsx` | 100 | 100 | 100 | 100 |
| **Total** | **99.81** | **97.50** | **98.33** | **99.81** |

#### Captura del reporte

![Reporte de cobertura de Vitest](docs/cobertura.png)

### Qué se prueba (por capa)

| Capa | Archivos de test | Casos principales |
|---|---|---|
| Funciones puras | `lib/formato.test.js`, `lib/validarCheckout.test.js` | precios/fechas, nombre/email/fecha de viaje |
| Cliente HTTP | `lib/api.test.js` | éxito JSON, error con JSON, error sin JSON y fallo de red traducido |
| Hook | `hooks/useDestinos.test.js` | éxito, error 500, respuesta no-array, abort y retry |
| Contexto | `context/ReservaContext.test.jsx`, `context/DestinosContext.test.jsx` | reducer, clamp 1–30, `localStorage` corrupto, provider y error de uso |
| Layout | `components/layout/*.test.jsx` | `Navbar` (badge 0/1/2), `AppLayout` (Outlet, footer y scroll) |
| Componentes | `components/ui/*.test.jsx` | tarjetas, `AvailabilityBadge`/`ReserveButton`, `CantidadControl`, `ErrorMessage` y `ReservaExitosa` |
| Páginas / rutas | `App.test.jsx`, `pages/*.test.jsx` | `Home` (loading/data/error/red), `DetalleDestino`, `Carrito` (éxito, error, retry y Nueva reserva), `NotFound` y 404 |

### Entorno de test

- `src/test/setup.js`: matchers de `jest-dom`, arranque/cierre del servidor MSW
  y limpieza de DOM y `localStorage` entre tests.
- `src/test/server.js`: `setupServer(...handlers)` reutilizando los **mismos**
  handlers de `src/mocks/handlers.js` (sin duplicar mocks).
- `src/test/utils.jsx`: `renderWithProviders` con `MemoryRouter` +
  `ApolloProvider` (cliente nuevo por test) + `ReservaProvider`.
- `src/test/jsdom-native-abort.js` *(nota técnica)*: entorno jsdom que restaura
  los `AbortController`/`AbortSignal` nativos de Node. Node 24 + jsdom + `fetch`
  los reemplaza y el `fetch` nativo los rechaza. Es solo configuración de test;
  no afecta a la app.

---

## 🧭 Pruebas E2E (Cypress)

Esta entrega agrega **5 specs con 10 pruebas E2E** que recorren los flujos
principales de la app como lo haría un usuario. Corren contra el **dev server
real** (`npm run dev:e2e`, puerto 5173) con **MSW activo**, reutilizando los
mismos handlers REST/GraphQL que desarrollo y las pruebas unitarias. **No se
usa `cy.intercept()`**: la app se prueba tal cual y MSW intercepta las
peticiones en el navegador.

### Cómo correrlas

| Comando | Uso |
|---|---|
| `npm run e2e` | **Todo-en-uno**: levanta Vite, espera `http://localhost:5173`, corre los 5 specs en Chrome headless y apaga el server. Es el comando recomendado. |
| `npm run cy:open` | Modo interactivo para desarrollo. Requiere tener `npm run dev:e2e` corriendo en otra terminal. |
| `npm run cy:run` | Cypress headless contra un server ya levantado. |

> Los mocks tienen `delay(1000)`. Cypress usa `defaultCommandTimeout: 6000` y
> esperas implícitas de `findBy*`; no hay `cy.wait(...)` fijos.

### Qué cubre cada spec

| Spec | Pruebas | Flujo cubierto |
|---|---:|---|
| `01-navegacion.cy.js` | 2 | Home con 4 destinos → clic en París → detalle con vuelos/hoteles → ruta inválida → 404 → vuelta al Home. |
| `02-reserva.cy.js` | 1 | Agregar `Air France` y `Hôtel Le Meurice` → badge del Navbar en 2 → carrito con subtotales `$920.000` / `$320.000` y total `$1.240.000`. |
| `03-checkout.cy.js` | 1 | Formulario válido (nombre, email, fecha futura) → mutation `CrearReserva` → código `RSV-…` → carrito vacío. |
| `04-manejo-errores.cy.js` | 3 | `error@test.com` conserva el carrito; slug inexistente muestra error GraphQL; `/?fail=500` muestra `ErrorMessage` con `Reintentar`. |
| `05-carrito.cy.js` | 3 | Cambio de cantidad de pasajeros, quitar un ítem y persistencia del carrito tras recargar. |

### Evidencia de la corrida

```text
Cypress: 16.5.0
Browser: Chrome 158 (headless)
Specs:   5

✔  01-navegacion.cy.js       00:04   2   2   -   -   -
✔  02-reserva.cy.js          00:02   1   1   -   -   -
✔  03-checkout.cy.js         00:04   1   1   -   -   -
✔  04-manejo-errores.cy.js   00:09   3   3   -   -   -
✔  05-carrito.cy.js          00:06   3   3   -   -   -
✔  All specs passed!         00:27   10  10  -   -   -

Screenshots: 0
Video: false
Retries: 0
```

#### Captura del reporte

![Reporte de Cypress E2E](docs/cypress-e2e.png)

La suite completa se ejecutó en las verificaciones finales con el mismo
resultado: **10/10 pruebas verdes, 0 fallos**.

### Nota técnica

`@testing-library/cypress` v10 no expone `cy.queryByRole`. Para verificar que
el panel de éxito **no** aparece después de un error de checkout se usa la
forma nativa de Cypress:

```js
cy.contains('¡Reserva confirmada!').should('not.exist')
```

Además, `cypress.config.js` usa `modifyObstructiveCode: false` para que
Cypress no reescriba `public/mockServiceWorker.js`. Sin ese ajuste, las
navegaciones sucesivas con el service worker de MSW podían quedar esperando
el evento `load` en Chrome.

### Aislamiento y estado

- Cada spec limpia `localStorage` en `beforeEach` (`cy.clearLocalStorage()`).
- Cada test visita su propia URL; no depende del orden ni del estado de otro test.
- El carrito se construye por UI con comandos reutilizables, no copiando
  `localStorage`.
- MSW no se resetea: sus handlers son deterministas y los errores se disparan
  con los triggers existentes (`?fail=500`, `error@test.com`, slug inválido).

---

## 🧹 Calidad de código

| Comando | Qué hace |
|---|---|
| `npm run lint` | ESLint 9 (flat config) con reglas de React, hooks y `no-unused-vars` |
| `npm run lint:fix` | Aplica correcciones automáticas |
| `npm run format` | Prettier 3 escribe el formato en todo el proyecto |
| `npm run format:check` | Falla si algún archivo no está formateado |

Configuración: `eslint.config.js`, `.prettierrc` y `.prettierignore`.
`public/mockServiceWorker.js` y `scripts/` quedan fuera del lint por ser
artefactos generados o scripts de build.

---

## 👤 Autor

Cristian Torres — Desarrollo Frontend II (PFY2202). Semana 5 (app) · Semana 6
(pruebas unitarias) · Semana 7 (pruebas E2E con Cypress).
