import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import PageHero from '../components/PageHero'
import { Ico } from '../components/Icons'
import { entrar } from '../services/api'
import { salvarSessao } from '../services/sessao'
import useSessao from '../services/useSessao'

export default function Entrar() {
  const sessao = useSessao()
  const navigate = useNavigate()
  const { state } = useLocation()
  const destino = state?.de || '/admin/imoveis/novo'
  const [form, setForm] = useState({ email: '', senha: '' })
  const [estado, setEstado] = useState({ enviando: false, erro: null })
  const campo = (k) => ({ value: form[k], onChange: (e) => setForm({ ...form, [k]: e.target.value }) })

  if (sessao && !estado.enviando) return <Navigate to={destino} replace />

  async function enviar(e) {
    e.preventDefault()
    setEstado({ enviando: true, erro: null })
    try {
      salvarSessao(await entrar(form.email, form.senha))
      navigate(destino, { replace: true })
    } catch (erro) {
      setForm({ ...form, senha: '' })
      setEstado({ enviando: false, erro })
    }
  }

  return (
    <>
      <PageHero titulo="Área do corretor" sub="Entre para cadastrar e gerenciar imóveis" />
      <section className="sec wrap pull">
        <form className="panel form login" onSubmit={enviar}>
          <h2><Ico name="lock" size={22} /> Entrar</h2>
          <label className="field">E-mail<input required type="email" maxLength={150} autoComplete="username" {...campo('email')} /></label>
          <label className="field">Senha<input required type="password" maxLength={200} autoComplete="current-password" {...campo('senha')} /></label>
          {state?.de && !estado.erro && <p className="alert info" role="status">Faça login para acessar essa página.</p>}
          {estado.erro && <p className="alert bad" role="alert">{estado.erro.message}</p>}
          <button className="btn block" disabled={estado.enviando}>{estado.enviando ? 'Entrando…' : 'Entrar'}</button>
          <p className="hint">Acesso exclusivo para corretores da Velteff. Visitantes não precisam de login.</p>
        </form>
      </section>
    </>
  )
}
