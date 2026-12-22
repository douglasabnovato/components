/*
 * A capa adiantada no index.html precisa ser a do primeiro destaque do catálogo
 * inicial; se o catálogo mudar e o HTML não, o navegador baixa uma imagem à toa.
 */
import { describe, expect, it } from 'vitest'
import html from '../../index.html?raw'
import { categoriasComVideos, destaqueDaCategoria } from '../dominio/catalogo'
import { catalogoInicial } from '../dominio/seed'
import { capaDoVideo } from '../dominio/youtube'

describe('capa adiantada no HTML', () => {
  it('é a do primeiro destaque do catálogo inicial', () => {
    const catalogo = catalogoInicial()
    const primeira = categoriasComVideos(catalogo)[0]!
    const video = destaqueDaCategoria(catalogo, primeira.id)!
    const adiantada = new DOMParser()
      .parseFromString(html, 'text/html')
      .querySelector('link[rel="preload"][as="image"]')
    expect(adiantada?.getAttribute('href')).toBe(capaDoVideo(video.youtubeId))
  })
})
/* Fim dos testes da capa adiantada. */
