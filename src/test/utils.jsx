import { ApolloClient, ApolloProvider, InMemoryCache } from '@apollo/client'
import { HttpLink } from '@apollo/client/link/http'
import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { DestinosProvider } from '../context/DestinosContext.jsx'
import { ReservaProvider } from '../context/ReservaContext.jsx'

// Cliente Apollo nuevo por test: evita que el cache filtre estado entre tests.
// URI absoluto para sortear la resolución de URLs relativas de HttpLink en Node;
// MSW matchea por el path `/graphql` sin importar el host.
function crearClienteTest() {
  return new ApolloClient({
    link: new HttpLink({ uri: 'http://localhost/graphql' }),
    cache: new InMemoryCache(),
  })
}

/**
 * Renderiza `ui` con los providers que usan las páginas.
 *
 * @param {React.ReactElement} ui
 * @param {{ route?: string, withDestinos?: boolean }} options
 *   route: entrada inicial del MemoryRouter (p. ej. '/destino/paris')
 *   withDestinos: añade DestinosProvider (Home, DetalleDestino, Navbar)
 */
export function renderWithProviders(
  ui,
  { route = '/', withDestinos = false } = {},
) {
  const client = crearClienteTest()

  function Providers({ children }) {
    const contenido = withDestinos ? (
      <DestinosProvider>{children}</DestinosProvider>
    ) : (
      children
    )

    return (
      <ApolloProvider client={client}>
        <MemoryRouter initialEntries={[route]}>
          <ReservaProvider>{contenido}</ReservaProvider>
        </MemoryRouter>
      </ApolloProvider>
    )
  }

  return { client, ...render(ui, { wrapper: Providers }) }
}
