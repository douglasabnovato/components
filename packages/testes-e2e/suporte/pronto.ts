/*
 * Quando um projeto está pronto para o teste: em vez de esperar a rede parar
 * (networkidle, que o Playwright desaconselha e que oscila com o GoatCounter
 * ou o Render), cada projeto espera um elemento próprio que só aparece depois
 * dos dados, e nenhuma região com aria-busy="true" (#52).
 */
import { expect, type Page } from '@playwright/test'

/* As seções do hub chegam depois da pintura e do tempo ocioso; no dev, a primeira visita ainda transforma o módulo. */
const ESPERA_SECOES_MS = 30_000
/* Os dados vêm da API compartilhada, que no Render pode acordar devagar. */
const ESPERA_DADOS_MS = 30_000

/* Um elemento por projeto que só existe com os dados carregados. */
const MARCADORES: Record<number, (page: Page) => ReturnType<Page['locator']>> = {
  0: (page) => page.locator('#filho-8'),
  1: (page) => page.locator('a[href*="/assistir/"]').first(),
  2: (page) => page.getByRole('button', { name: /^Excluir / }).first(),
  3: (page) => page.locator('a[href*="/heroi/"]').first(),
  4: (page) => page.locator('a[href$="/contato"]').first(),
  5: (page) => page.getByRole('status').filter({ hasText: /pendentes? · / }),
  6: (page) => page.locator('a[href*="/jogo/"]').first(),
  7: (page) => page.locator('a[href*="/licao/"]').first(),
  8: (page) => page.locator('a[href*="/aprendizado/"]').first(),
}

/* Espera o conteúdo principal, o marcador do projeto, nenhum aria-busy e as animações finitas pararem.
   O Motion mantém o fade de opacidade mesmo com movimento reduzido; medir o
   contraste no meio dele acusa um texto que, parado, passa (run 43819879782). */
export async function esperarPronto(page: Page, numero: number) {
  const marcador = MARCADORES[numero]
  if (!marcador) throw new Error(`O projeto ${numero} não tem marcador de pronto`)
  await expect(page.locator('main').first()).toBeVisible()
  await expect(marcador(page)).toBeAttached({
    timeout: numero === 0 ? ESPERA_SECOES_MS : ESPERA_DADOS_MS,
  })
  await expect(page.locator('[aria-busy="true"]')).toHaveCount(0, { timeout: ESPERA_DADOS_MS })
  await page.waitForFunction(() =>
    document
      .getAnimations()
      .filter((animacao) => animacao.effect?.getTiming().iterations !== Infinity)
      .every((animacao) => animacao.playState !== 'running'),
  )
}
/* Fim do pronto. */
