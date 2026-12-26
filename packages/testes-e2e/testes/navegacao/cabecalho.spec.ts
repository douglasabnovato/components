/*
 * Cabeçalho que acompanha a rolagem: voltando com Shift+Tab, nada que recebe o
 * foco fica atrás dele. No celular ele tem até 179 px, mais que a folga fixa de
 * antes (96 px). No hub, o menu aberto também não pode esconder o foco.
 */
import { enderecoDoProjeto, projetoDoEcossistema } from '@components/ui/ecossistema'
import { esperarPronto } from '../../suporte/pronto'
import { expect, test } from '../../suporte/teste'

/* Quantos itens conferir, do fim da página para cima: passa da primeira tela em todos. */
const PASSOS = 60

for (const numero of [1, 2, 3, 6, 7, 8]) {
  const { nome } = projetoDoEcossistema(numero)
  test(`0${numero} · ${nome}: Shift+Tab não deixa o foco atrás do cabeçalho no celular`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 700 })
    await page.goto(enderecoDoProjeto(numero, '', !process.env.URL_BASE))
    await esperarPronto(page, numero)

    await page.locator('footer').last().scrollIntoViewIfNeeded()
    await page.locator('main a, main button, footer a').last().focus()
    const escondidos: string[] = []
    let conferidos = 0
    for (let i = 0; i < PASSOS; i++) {
      await page.keyboard.press('Shift+Tab')
      const foco = await page.evaluate(() => {
        const el = document.activeElement
        const cabecalho = document.querySelector('header')
        if (!el || el === document.body || !cabecalho || cabecalho.contains(el)) return null
        const { top, height } = el.getBoundingClientRect()
        const nomeDoItem = el.getAttribute('aria-label') ?? el.textContent ?? el.id
        /* O painel mais alto que a tela (abas do Flix) não cabe inteiro em posição nenhuma. */
        const cabe = height <= innerHeight - cabecalho.offsetHeight
        const falta = cabe ? cabecalho.offsetHeight - top : 0
        return { item: nomeDoItem.trim().slice(0, 40), falta }
      })
      if (!foco) break
      conferidos += 1
      if (foco.falta > 0) escondidos.push(`${foco.item} (${Math.round(foco.falta)} px)`)
    }
    expect(conferidos).toBeGreaterThanOrEqual(4)
    expect(escondidos, 'Itens que receberam o foco atrás do cabeçalho').toEqual([])
  })
}

test('00 · Hub: o menu do celular não esconde o foco, e o Esc devolve o foco ao botão', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 700 })
  await page.goto('./')
  await esperarPronto(page, 0)
  const barra = page.getByRole('navigation', { name: 'Principal' })
  const botao = barra.locator('button[aria-controls]:visible')
  await botao.click()
  await expect(botao).toHaveAttribute('aria-expanded', 'true')

  await page.keyboard.press('Tab')
  await page.keyboard.press('Escape')
  await expect(botao).toHaveAttribute('aria-expanded', 'false')
  await expect(botao).toBeFocused()

  await page.keyboard.press('Enter')
  const itens = await page.locator('header ul a:visible').count()
  expect(itens).toBeGreaterThan(5)
  /* Até o último item, o menu segue aberto; o Tab seguinte sai dele. */
  for (let i = 0; i < itens; i++) await page.keyboard.press('Tab')
  await expect(botao).toHaveAttribute('aria-expanded', 'true')
  await page.keyboard.press('Tab')
  await expect(botao).toHaveAttribute('aria-expanded', 'false')
  const coberto = await page.evaluate(() => {
    const el = document.activeElement as HTMLElement
    const { x, y, width, height } = el.getBoundingClientRect()
    const emCima = document.elementFromPoint(x + width / 2, y + height / 2)
    return !emCima || !(el.contains(emCima) || emCima.contains(el))
  })
  expect(coberto, 'O item com foco está coberto').toBe(false)
})
/* Fim do teste do cabeçalho. */
