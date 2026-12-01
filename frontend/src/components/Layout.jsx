import { useEffect, useState } from 'react'
import { NavLink, Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import Logo from './Logo'
import { Ico } from './Icons'
import { useTelefones } from '../services/useAsync'
import useSessao from '../services/useSessao'
import { encerrarSessao } from '../services/sessao'
import { REDES_SOCIAIS } from '../services/redes'

const LINKS = [['/', 'Início'], ['/aluguel', 'Aluguel'], ['/venda', 'Compra e venda'], ['/anunciar', 'Anuncie seu imóvel'], ['/sobre', 'Sobre nós'], ['/contato', 'Contato']]

export default function Layout() {
  const [aberto, setAberto] = useState(false)
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const tels = useTelefones()
  const sessao = useSessao()

  useEffect(() => {
    setAberto(false)
    window.scrollTo(0, 0)
  }, [pathname])

  function sair() {
    encerrarSessao()
    navigate('/')
  }

  return (
    <>
      <header className="hdr">
        <div className="wrap">
          <Link to="/" aria-label="Velteff Imobiliária, página inicial"><Logo className="logo" /></Link>
          <nav id="menu" className={`nav${aberto ? ' open' : ''}`} aria-label="Principal">
            {LINKS.map(([to, t]) => <NavLink key={to} to={to} end={to === '/'}>{t}</NavLink>)}
          </nav>
          <a className="hdr-tel" href={`tel:${tels[0].replace(/\D/g, '')}`}>{tels[0]}</a>
          <button className="burger" aria-expanded={aberto} aria-controls="menu" aria-label="Menu" onClick={() => setAberto(!aberto)}>
            <Ico name={aberto ? 'close' : 'menu'} size={26} />
          </button>
        </div>
      </header>
      <main><Outlet /></main>
      <footer className="ftr">
        <div className="wrap ftr-grid">
          <div className="ftr-col">
            <Logo className="logo" />
            <p>Corretores: {tels.join(' · ')}</p>
            <p>Endereço fictício, 123 · Centro · Florianópolis - SC</p>
          </div>
          <div className="ftr-col">
            <p className="ftr-t">Siga a Velteff</p>
            <ul className="social ftr-social">
              {REDES_SOCIAIS.map(([ico, nome, url]) => (
                <li key={ico}>
                  <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`${nome} (abre em nova aba)`} title={nome}><Ico name={ico} size={20} /></a>
                </li>
              ))}
            </ul>
          </div>
          <div className="ftr-col">
            <p className="ftr-t">Área do corretor</p>
            {sessao ? (
              <>
                <p>Olá, {sessao.usuario?.nome}</p>
                <Link className="ftr-link" to="/admin/imoveis/novo">Cadastrar imóvel</Link>
                <button type="button" className="ftr-link ftr-sair" onClick={sair}>Sair</button>
              </>
            ) : (
              <Link className="ftr-link" to="/entrar">Entrar</Link>
            )}
          </div>
        </div>
      </footer>
    </>
  )
}
