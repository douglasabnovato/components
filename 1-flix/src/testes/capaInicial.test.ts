/*
 * A capa adiantada no index.html precisa ser a do primeiro destaque do catálogo
 * inicial, e só na Início; fora disso, o navegador pode baixar uma imagem à toa.
 */
import { describe, expect, it } from 'vitest'
import html from '../../index.html?raw'
import { categoriasComVideos, destaqueDaCategoria } from '../dominio/catalogo'
import { catalogoInicial } from '../dominio/seed'
import { capaDoVideo } from '../dominio/youtube'

/* Roda o script do index.html como se a página abrisse no endereço dado e devolve a capa pedida. */
function capaPedida(endereco: string) {
  const pagina = new DOMParser().parseFromString(html, 'text/html')
  const script = [...pagina.scripts].find((s) => s.textContent?.includes('preload'))!
  new Function('document', 'location', script.textContent!)(
    pagina,
    new URL(endereco, 'https://exemplo.test'),
  )
  return pagina.querySelector('link[rel="preload"][as="image"]')?.getAttribute('href')
}

describe('capa adiantada no HTML', () => {
  it('é a do primeiro destaque do catálogo inicial', () => {
    const catalogo = catalogoInicial()
    const primeira = categoriasComVideos(catalogo)[0]!
    const video = destaqueDaCategoria(catalogo, primeira.id)!
    expect(capaPedida('/flix/')).toBe(capaDoVideo(video.youtubeId))
    expect(capaPedida('/')).toBe(capaDoVideo(video.youtubeId))
  })

  it.each(['/flix/painel', '/flix/assistir/react-100', '/flix/?busca=react', '/painel'])(
    'não é pedida em %s',
    (endereco) => {
      expect(capaPedida(endereco)).toBeUndefined()
    },
  )
})
/* Fim dos testes da capa adiantada. */
