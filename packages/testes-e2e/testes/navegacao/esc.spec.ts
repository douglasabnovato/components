/*
 * Esc nos diálogos (issue #52, critério 8 do docs/MVP.md). O diálogo de
 * exclusão do Cadastro abre só pelo teclado; o Esc e o "Cancelar" fecham sem
 * excluir, e o foco volta ao botão que abriu. O MegaMenu do @components/ui não
 * é usado em nenhum aplicativo hoje: o Esc dele fica no teste de componente
 * (packages/ui/src/testes/componentes.test.tsx).
 */
import { enderecoDoProjeto } from '@components/ui/ecossistema'
import type { Locator, Page } from '@playwright/test'
import { esperarPronto } from '../../suporte/pronto'
import { expect, test } from '../../suporte/teste'

const CADASTRO = 2
const LIMITE_PARA_ACHAR = 120

/* Aperta Tab até o foco chegar ao elemento; falha no limite. */
async function tabularAte(page: Page, alvo: Locator) {
  for (let i = 0; i < LIMITE_PARA_ACHAR; i++) {
    await page.keyboard.press('Tab')
    if (await alvo.evaluate((el) => el === document.activeElement)) return
  }
  throw new Error('Tab não chegou ao elemento')
}

/* Na origem API (?origem=api), nenhum DELETE de cliente chega à API: cada pedido é
   anotado e abortado, para uma exclusão por engano não apagar dados dela. */
async function bloquearExclusoes(page: Page) {
  const exclusoes: string[] = []
  await page.route('**/clientes/**', (rota) => {
    if (rota.request().method() !== 'DELETE') return rota.fallback()
    exclusoes.push(rota.request().url())
    return rota.abort()
  })
  return exclusoes
}

/* Abre o Cadastro e o diálogo de exclusão do 1º cliente só com Tab e Enter. */
async function abrirExclusaoPeloTeclado(page: Page, origem: Origem) {
  const consulta = origem === 'api' ? '?origem=api' : ''
  await page.goto(enderecoDoProjeto(CADASTRO, consulta, !process.env.URL_BASE))
  await esperarPronto(page, CADASTRO)
  const excluir = page.getByRole('button', { name: /^Excluir / }).first()
  const nome = ((await excluir.textContent()) ?? '').replace(/^Excluir\s*/, '').trim()
  await tabularAte(page, excluir)
  await page.keyboard.press('Enter')
  const dialogo = page.getByRole('dialog', { name: `Excluir ${nome}?` })
  await expect(dialogo).toBeVisible()
  /* O <dialog> modal leva o foco para dentro dele. */
  await expect.poll(() => dialogo.evaluate((d) => d.contains(document.activeElement))).toBe(true)
  return { excluir, nome, dialogo }
}

/* As 2 origens do Cadastro: a memória (padrão) e a API compartilhada. */
type Origem = 'memoria' | 'api'

for (const origem of ['memoria', 'api'] as const)
  test.describe(`02 · Cadastro (${origem}): diálogo de exclusão pelo teclado`, () => {
    test('o Esc fecha sem excluir e o foco volta ao botão Excluir', async ({ page }) => {
      const exclusoes = await bloquearExclusoes(page)
      const { excluir, nome, dialogo } = await abrirExclusaoPeloTeclado(page, origem)
      await page.keyboard.press('Escape')
      await expect(dialogo).toBeHidden()
      await expect(excluir).toBeFocused()
      /* Uma exclusão por engano termina logo depois do Enter: na origem padrão (memória) em
       milissegundos, e na API pelo DELETE. Espera um pouco e só então confere que nada saiu. */
      await page.waitForTimeout(500)
      expect(exclusoes, 'nenhum DELETE de cliente').toEqual([])
      await expect(page.getByText(`${nome} excluído.`)).toHaveCount(0)
      await expect(page.getByRole('rowheader', { name: new RegExp(nome) })).toBeVisible()
    })

    test('o Tab não chega à página por trás, e o "Cancelar" fecha e devolve o foco', async ({
      page,
    }) => {
      const exclusoes = await bloquearExclusoes(page)
      const { excluir, nome, dialogo } = await abrirExclusaoPeloTeclado(page, origem)
      /* O <dialog> modal deixa o resto da página inerte. Depois do último botão, o
       Chromium leva o foco para fora do documento (a barra do navegador), e não
       para trás do diálogo: o foco fica no diálogo ou em lugar nenhum (body). */
      for (let i = 0; i < 6; i++) {
        await page.keyboard.press('Tab')
        const onde = await dialogo.evaluate((d) =>
          d.contains(document.activeElement)
            ? 'diálogo'
            : document.activeElement === document.body || !document.activeElement
              ? 'fora do documento'
              : `atrás do diálogo: ${document.activeElement.outerHTML.slice(0, 80)}`,
        )
        expect(onde).not.toMatch(/^atrás/)
      }
      await tabularAte(page, dialogo.getByRole('button', { name: 'Cancelar' }))
      await page.keyboard.press('Enter')
      await expect(dialogo).toBeHidden()
      await expect(excluir).toBeFocused()
      /* Uma exclusão por engano termina logo depois do Enter: na origem padrão (memória) em
       milissegundos, e na API pelo DELETE. Espera um pouco e só então confere que nada saiu. */
      await page.waitForTimeout(500)
      expect(exclusoes, 'nenhum DELETE de cliente').toEqual([])
      await expect(page.getByText(`${nome} excluído.`)).toHaveCount(0)
      await expect(page.getByRole('rowheader', { name: new RegExp(nome) })).toBeVisible()
    })
  })
/* Fim do teste do Esc. */
