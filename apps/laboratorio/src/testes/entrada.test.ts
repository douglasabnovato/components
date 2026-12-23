/*
 * Ponto de entrada do Laboratório: aberto em /laboratorio, sem a barra no fim, o app aparece.
 */
import { waitFor } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  window.history.replaceState(null, '', '/')
})

it('abre em /laboratorio, sem a barra no fim, e guarda a busca e a âncora', async () => {
  vi.stubEnv('BASE_URL', '/laboratorio/')
  vi.stubGlobal('fetch', () => new Promise(() => {}))
  document.body.innerHTML = '<div id="raiz"></div>'
  window.history.replaceState(null, '', '/laboratorio?teste=1#topo')

  await import('../main')

  await waitFor(() => expect(document.getElementById('raiz')).not.toBeEmptyDOMElement())
  expect(window.location.pathname).toBe('/laboratorio/')
  expect(window.location.search + window.location.hash).toBe('?teste=1#topo')
})
/* Fim do teste do ponto de entrada. */
