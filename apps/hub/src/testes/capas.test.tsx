/*
 * Capas do Flix no hub: cada imagem oferece os arquivos de 480, 640 e 1280 px
 * com a largura exibida, para o navegador não esticar a de 480.
 */
import { render } from '@testing-library/react'
import { expect, it } from 'vitest'
import { SecaoFlix } from '../secoes/Flix/SecaoFlix'

it('as capas oferecem arquivos até 1280 px e dizem a largura exibida', () => {
  const { container } = render(<SecaoFlix />)
  const capas = [...container.querySelectorAll('img')]
  expect(capas.length).toBeGreaterThan(0)
  for (const capa of capas) {
    expect(capa.srcset).toMatch(/hqdefault\.jpg 480w, .*maxresdefault\.jpg 1280w$/)
    expect(capa.sizes).not.toBe('')
  }
})
/* Fim dos testes das capas. */
