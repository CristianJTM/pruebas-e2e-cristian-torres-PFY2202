import { builtinEnvironments } from 'vitest/environments'

// Entorno jsdom que preserva los AbortController/AbortSignal NATIVOS de Node.
//
// Vitest 2/3 reemplaza globalThis.AbortController por el de jsdom, pero el
// fetch nativo de Node 24 (undici) valida `signal instanceof AbortSignal`
// contra su propia clase y rechaza los de jsdom con:
//   TypeError: RequestInit: Expected signal (...) to be an instance of AbortSignal.
// Solución: capturar los nativos antes de que jsdom los pise y restaurarlos.
const jsdomEnv = builtinEnvironments.jsdom

export default {
  name: 'jsdom-native-abort',
  transformMode: 'web',

  async setup(global, options) {
    // Node 22+ expone localStorage/sessionStorage inertes que ensombrecen los
    // de jsdom; se eliminan para que jsdom instale los suyos.
    delete global.localStorage
    delete global.sessionStorage

    const NativeAbortController = global.AbortController
    const NativeAbortSignal = global.AbortSignal

    const env = await jsdomEnv.setup(global, options)

    global.AbortController = NativeAbortController
    global.AbortSignal = NativeAbortSignal

    return env
  },
}
