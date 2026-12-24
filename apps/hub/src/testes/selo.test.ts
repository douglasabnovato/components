/*
 * Selo "Banner" na seção do Flix: o fundo escuro mantém o texto branco legível até sobre uma capa
 * toda branca. O jsdom não desenha a tela; a conta sai das cores escritas no CSS.
 */
import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

/* Luminância relativa de um cinza (0 a 255), pela fórmula da WCAG. */
function luminancia(cinza: number) {
  const v = cinza / 255
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
}

it('o selo Banner tem 4,5:1 sobre uma capa toda branca', () => {
  const css = readFileSync('src/secoes/Flix/SecaoFlix.module.css', 'utf8')
  const regra = /\.selo \{([^}]*)\}/.exec(css)?.[1] ?? ''
  // A letra tem de ser branca: a cor do próprio selo ou, sem ela, a do quadro em volta
  const quadro = /\.destaque \{([^}]*)\}/.exec(css)?.[1] ?? ''
  const cor = /^ {2}color: ([^;]+);/m
  expect(cor.exec(regra)?.[1] ?? cor.exec(quadro)?.[1]).toBe('#ffffff')
  const opacidade = Number(/background: rgb\(0 0 0 \/ ([\d.]+)\)/.exec(regra)?.[1])
  const contraste = 1.05 / (luminancia(255 * (1 - opacidade)) + 0.05)
  expect(contraste).toBeGreaterThanOrEqual(4.5)
})
/* Fim do teste do selo Banner. */
