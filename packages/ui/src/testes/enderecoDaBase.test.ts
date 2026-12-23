/*
 * Barra no fim do endereço: só a base sem a barra muda.
 */
import { afterEach, describe, expect, it } from 'vitest'
import { acertarBarraFinal } from '../utilitarios/enderecoDaBase'

afterEach(() => window.history.replaceState(null, '', '/'))

describe('acertarBarraFinal', () => {
  it.each([
    ['/flix', '/flix/', '/flix/'],
    ['/flix?busca=react#topo', '/flix/', '/flix/?busca=react#topo'],
    ['/flix/', '/flix/', '/flix/'],
    ['/flix/painel', '/flix/', '/flix/painel'],
    ['/flixtv', '/flix/', '/flixtv'],
    ['/painel', '/', '/painel'],
  ])('%s com a base %s vira %s', (endereco, base, esperado) => {
    window.history.replaceState(null, '', endereco)
    acertarBarraFinal(base)
    const { pathname, search, hash } = window.location
    expect(pathname + search + hash).toBe(esperado)
  })
})
/* Fim dos testes da barra no fim do endereço. */
