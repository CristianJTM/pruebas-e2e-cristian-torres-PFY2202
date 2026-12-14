import { describe, it, expect } from 'vitest'
import { ApolloClient } from '@apollo/client'
import { apolloClient } from './apolloClient.js'

describe('apolloClient', () => {
  it('crea un cliente Apollo con cache en memoria y link HTTP', () => {
    expect(apolloClient).toBeInstanceOf(ApolloClient)
    expect(apolloClient.cache).toBeDefined()
    expect(apolloClient.link).toBeDefined()
  })
})
