import { useEffect, useState } from 'react'
import { NavLink, Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import Logo from './Logo'
import { Ico } from './Icons'
import { useTelefones } from '../services/useAsync'
import useSessao from '../services/useSessao'
import { encerrarSessao } from '../services/sessao'
import { REDES_SOCIAIS } from '../services/redes'
import { ehEquipe } from '../services/papeis'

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
          {sessao ? (
            <div className="hdr-conta">
              <Link className="hdr-ola" to="/perfil" title="Meu perfil">Olá, {sessao.usuario?.nome?.split(' ')[0]}</Link>
              <button type="button" className="btn sm" onClick={sair}>Sair</button>
            </div>
          ) : (
            <Link className="btn sm hdr-entrar" to="/entrar">Entrar</Link>
          )}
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
            <p className="ftr-t">Minha conta</p>
            {sessao ? (
              <>
                <p>Olá, {sessao.usuario?.nome}</p>
                <Link className="ftr-link" to="/perfil">Meu perfil</Link>
                {ehEquipe(sessao) && <Link className="ftr-link" to="/admin/imoveis/novo">Cadastrar imóvel</Link>}
                <button type="button" className="ftr-link ftr-sair" onClick={sair}>Sair</button>
              </>
            ) : (
              <>
                <Link className="ftr-link" to="/entrar">Entrar</Link>
                <Link className="ftr-link" to="/cadastro">Criar conta</Link>
              </>
            )}
          </div>
        </div>
      </footer>
    </>
  )
}
