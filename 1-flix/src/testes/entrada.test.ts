/*
 * Ponto de entrada do Flix: aberto em /flix, sem a barra no fim, o app aparece.
 */
import { waitFor } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  window.history.replaceState(null, '', '/')
})

it('abre em /flix, sem a barra no fim, e guarda a busca e a âncora', async () => {
  vi.stubEnv('BASE_URL', '/flix/')
  vi.stubGlobal('fetch', () => new Promise(() => {}))
  document.body.innerHTML = '<div id="raiz"></div>'
  window.history.replaceState(null, '', '/flix?teste=1#topo')

  await import('../main')

  await waitFor(() => expect(document.getElementById('raiz')).not.toBeEmptyDOMElement())
  expect(window.location.pathname).toBe('/flix/')
  expect(window.location.search + window.location.hash).toBe('?teste=1#topo')
})
/* Fim do teste do ponto de entrada. */
