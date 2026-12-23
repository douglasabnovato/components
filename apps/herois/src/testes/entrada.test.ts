/*
 * Ponto de entrada do Portal de Heróis: aberto em /herois, sem a barra no fim, o app aparece.
 */
import { waitFor } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  window.history.replaceState(null, '', '/')
})

it('abre em /herois, sem a barra no fim, e guarda a busca e a âncora', async () => {
  vi.stubEnv('BASE_URL', '/herois/')
  vi.stubGlobal('fetch', () => new Promise(() => {}))
  document.body.innerHTML = '<div id="raiz"></div>'
  window.history.replaceState(null, '', '/herois?teste=1#topo')

  await import('../main')

  await waitFor(() => expect(document.getElementById('raiz')).not.toBeEmptyDOMElement())
  expect(window.location.pathname).toBe('/herois/')
  expect(window.location.search + window.location.hash).toBe('?teste=1#topo')
})
/* Fim do teste do ponto de entrada. */
