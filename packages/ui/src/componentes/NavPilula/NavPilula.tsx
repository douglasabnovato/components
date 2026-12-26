/*
 * NavPilula: navegação principal flutuante em pílula, centralizada no topo.
 * No desktop mostra links, um megamenu e uma ação; no celular vira um botão
 * "Menu" que abre um painel com os mesmos destinos. O painel fecha com Esc (o
 * foco volta ao botão), com um toque fora ou quando o foco sai da barra.
 */
import { useEffect, useId, useRef, useState, type FocusEvent, type ReactNode } from 'react'
import { MegaMenu, MegaMenuGrade, type ItemMegaMenu } from '../MegaMenu/MegaMenu'
import styles from './NavPilula.module.css'

export type LinkNav = {
  href: string
  rotulo: string
}

type Props = {
  marca: ReactNode
  hrefMarca?: string
  rotuloMarca: string
  links: LinkNav[]
  mega?: { rotulo: string; itens: ItemMegaMenu[] }
  acao?: ReactNode
  indicador?: ReactNode
}

/* Renderiza a pílula e controla o painel do celular. */
export function NavPilula({
  marca,
  hrefMarca = '#topo',
  rotuloMarca,
  links,
  mega,
  acao,
  indicador,
}: Props) {
  const [aberto, setAberto] = useState(false)
  const idPainel = useId()
  const raiz = useRef<HTMLElement>(null)
  const botao = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!aberto) return
    /* Fecha o painel do celular com Esc e devolve o foco ao botão. */
    function aoTeclar(evento: KeyboardEvent) {
      if (evento.key !== 'Escape') return
      setAberto(false)
      botao.current?.focus()
    }

    /* Fecha quando o toque acontece fora da barra e do painel. */
    function aoTocarFora(evento: MouseEvent) {
      if (!raiz.current?.contains(evento.target as Node)) setAberto(false)
    }

    document.addEventListener('keydown', aoTeclar)
    document.addEventListener('mousedown', aoTocarFora)
    return () => {
      document.removeEventListener('keydown', aoTeclar)
      document.removeEventListener('mousedown', aoTocarFora)
    }
  }, [aberto])

  /* Fecha quando o foco vai para a página, para o Tab não andar atrás do painel. */
  function aoSairFoco(evento: FocusEvent) {
    if (evento.relatedTarget && !raiz.current?.contains(evento.relatedTarget)) setAberto(false)
  }

  /* Fecha o painel depois de escolher um destino. */
  const fechar = () => setAberto(false)

  return (
    <header className={styles.cabecalho} ref={raiz} onBlur={aoSairFoco}>
      <nav className={styles.pilula} aria-label="Principal">
        <a className={styles.marca} href={hrefMarca} aria-label={rotuloMarca}>
          {marca}
        </a>

        <div className={styles.desktop}>
          {mega ? <MegaMenu rotulo={mega.rotulo} itens={mega.itens} /> : null}
          {links.map((link) => (
            <a key={link.href} className={styles.link} href={link.href}>
              {link.rotulo}
            </a>
          ))}
        </div>

        {indicador ? <div className={styles.indicador}>{indicador}</div> : null}
        {acao ? <div className={styles.acao}>{acao}</div> : null}

        <button
          ref={botao}
          type="button"
          className={styles.menu}
          aria-expanded={aberto}
          aria-controls={idPainel}
          onClick={() => setAberto((v) => !v)}
        >
          {aberto ? 'Fechar' : 'Menu'}
        </button>
      </nav>

      <div id={idPainel} className={styles.painel} hidden={!aberto}>
        {mega ? (
          <>
            <p className={styles.tituloPainel}>{mega.rotulo}</p>
            <MegaMenuGrade itens={mega.itens} aoEscolher={fechar} />
          </>
        ) : null}
        <ul className={styles.linksPainel}>
          {links.map((link) => (
            <li key={link.href}>
              <a href={link.href} onClick={fechar}>
                {link.rotulo}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </header>
  )
}
/* Fim da NavPilula. */
