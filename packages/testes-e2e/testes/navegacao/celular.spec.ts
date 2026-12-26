/*
 * Hub no celular (critério 8 do docs/MVP.md, WCAG 1.4.10): a 375 e a 320 px, o
 * topo cabe na tela. A página não rola para o lado mesmo com o texto cortado,
 * porque o topo esconde a sobra; por isso o teste mede a borda de cada bloco (#77).
 */
import { esperarPronto } from '../../suporte/pronto'
import { expect, test } from '../../suporte/teste'

for (const largura of [375, 320]) {
  test(`00 · Hub: o topo cabe em ${largura} px, com o mesmo respiro dos 2 lados`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: largura, height: 812 })
    await page.goto('./')
    await esperarPronto(page, 0)

    const blocos = page.locator('#topo').locator('h1, p, dl, ul, ul a')
    expect(await blocos.count()).toBeGreaterThanOrEqual(13)
    const fora = await blocos.evaluateAll((elementos) => {
      const tela = document.documentElement.clientWidth
      return elementos
        .map((el) => {
          const caixa = el.getBoundingClientRect()
          const sobra = el.scrollWidth - el.clientWidth
          return {
            texto: el.textContent?.trim().slice(0, 30),
            esquerda: caixa.left,
            direita: tela - caixa.right,
            sobra,
          }
        })
        .filter((b) => b.esquerda < 15.5 || b.direita < 15.5 || b.sobra > 1)
    })
    expect(fora, 'Blocos do topo fora da margem de 16 px ou com texto cortado').toEqual([])
  })
}

/* A barra é fixa e não faz a página rolar: sem medir a borda, o botão Menu cortado passaria despercebido. */
for (const fonte of ['do projeto', 'reserva larga']) {
  test(`00 · Hub: a barra do topo cabe em 320 px com a fonte ${fonte}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 })
    await page.goto('./')
    await esperarPronto(page, 0)
    if (fonte === 'reserva larga') {
      await page.addStyleTag({
        content: '* { font-family: Verdana, "DejaVu Sans", sans-serif !important; }',
      })
    }

    const barra = page.getByRole('navigation', { name: 'Principal' })
    const direita = () =>
      barra.evaluate((el) =>
        Math.max(...[el, ...el.children].map((x) => x.getBoundingClientRect().right)),
      )
    expect(await direita()).toBeLessThanOrEqual(304.5)
    await barra.getByRole('button', { name: 'Menu' }).click()
    await expect(barra.getByRole('button', { name: 'Fechar' })).toBeVisible()
    expect(await direita()).toBeLessThanOrEqual(304.5)
  })
}

/* As seções também escondem a sobra (overflow: clip): texto além da borda some sem rolagem.
   Fica de fora o que rola de propósito (trilho, tabela) e o carrossel, que mostra a ponta do vizinho. */
for (const largura of [375, 320]) {
  test(`00 · Hub: nenhuma seção corta texto em ${largura} px`, async ({ page }) => {
    await page.setViewportSize({ width: largura, height: 812 })
    await page.goto('./')
    await esperarPronto(page, 0)

    const cortados = await page.locator('section[id^="filho-"]').evaluateAll((secoes) => {
      const tela = document.documentElement.clientWidth
      const rolaOuEspia = (el: Element) => {
        for (let pai = el.parentElement; pai; pai = pai.parentElement) {
          if (pai.matches('[aria-roledescription="carrossel"]')) return true
          if (/auto|scroll/.test(getComputedStyle(pai).overflowX)) return true
        }
        return false
      }
      return secoes.flatMap((secao) =>
        [...secao.querySelectorAll('*')]
          .filter((el) => el.textContent?.trim() && el.getBoundingClientRect().width > 2)
          .filter((el) => el.getBoundingClientRect().right > tela + 1 && !rolaOuEspia(el))
          .map((el) => `${secao.id}: ${el.textContent?.trim().slice(0, 30)}`),
      )
    })
    expect(cortados).toEqual([])
  })
}
/* Fim do teste do hub no celular. */
