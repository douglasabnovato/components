/*
 * Salto da tela (CLS) no Flix a 375 px: do "Carregando" até o conteúdo, nada pode
 * sair do lugar. Inclui as telas mais baixas que a janela (vídeo que não existe e
 * busca sem resultado), em que o rodapé subia para dentro dela (#60). Mede o layout-shift do Chromium.
 * As fontes ficam sem resposta: a troca da fonte reserva pela da página também mexe
 * no cabeçalho, de um jeito que muda com o sistema, e é outro assunto.
 */
import { enderecoDoProjeto } from '@components/ui/ecossistema'
import { expect, test } from '../../suporte/teste'

type Salto = PerformanceEntry & { value: number; hadRecentInput: boolean }

const TELAS = [
  { nome: 'Início', caminho: '', titulo: /vídeos em destaque/ },
  { nome: 'Assistir', caminho: 'assistir/react-100', titulo: 'React in 100 Seconds' },
  { nome: 'vídeo que não existe', caminho: 'assistir/nao-existe', titulo: 'Vídeo não encontrado' },
  { nome: 'busca sem resultado', caminho: '?busca=zzzz', titulo: 'Busca: “zzzz”' },
  {
    nome: 'edição de vídeo que não existe',
    caminho: 'painel/videos/nao-existe/editar',
    titulo: 'Vídeo não encontrado',
  },
]

for (const { nome, caminho, titulo } of TELAS) {
  test(`01 · Flix: nada salta ao abrir (${nome})`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    await page.route(/\.woff2?(\?|$)/, () => {})
    /* O load esperaria as fontes, que não chegam. */
    await page.goto(enderecoDoProjeto(1, caminho, !process.env.URL_BASE), { waitUntil: 'commit' })
    await expect(page.getByRole('heading', { level: 1, name: titulo })).toBeVisible()

    const cls = await page.evaluate(
      () =>
        new Promise<number>((resolver) => {
          let soma = 0
          new PerformanceObserver((lista) => {
            for (const salto of lista.getEntries() as Salto[]) {
              if (!salto.hadRecentInput) soma += salto.value
            }
          }).observe({ type: 'layout-shift', buffered: true })
          /* O observador entrega os saltos já ocorridos numa tarefa seguinte. */
          setTimeout(() => resolver(soma), 500)
        }),
    )
    expect(cls, 'CLS da abertura').toBeLessThan(0.01)
  })
}
/* Fim do teste de salto. */
