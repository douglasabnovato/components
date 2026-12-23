/*
 * Barra no fim do endereço. Cada filho é publicado numa pasta (/flix/), e o site
 * também entrega o app em /flix. Sem a barra, o endereço não casa com a base do
 * roteador, e a tela fica em branco.
 */

/* Troca /flix por /flix/ sem recarregar, com a busca e a âncora. Chamar antes de montar o roteador. */
export function acertarBarraFinal(base: string): void {
  const { pathname, search, hash } = window.location
  if (`${pathname}/` === base) {
    window.history.replaceState(window.history.state, '', base + search + hash)
  }
}
/* Fim da barra no fim do endereço. */
