/*
 * useAlturaCabecalho: guarda a altura do cabeçalho em --altura-cabecalho. O
 * tokens.css usa essa medida para nada que recebe o foco, nem o # do endereço,
 * parar atrás do cabeçalho, que cresce no celular.
 */
import { useEffect, useRef } from 'react'

/* Devolve a ref para pôr no <header>. */
export function useAlturaCabecalho() {
  const cabecalho = useRef<HTMLElement>(null)

  useEffect(() => {
    const elemento = cabecalho.current
    if (!elemento || typeof ResizeObserver === 'undefined') return
    const raiz = document.documentElement
    const observador = new ResizeObserver(() => {
      raiz.style.setProperty('--altura-cabecalho', `${elemento.offsetHeight}px`)
    })
    observador.observe(elemento)
    return () => {
      observador.disconnect()
      raiz.style.removeProperty('--altura-cabecalho')
    }
  }, [])

  return cabecalho
}
/* Fim do useAlturaCabecalho. */
