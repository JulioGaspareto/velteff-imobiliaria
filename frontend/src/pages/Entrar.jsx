import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import PageHero from '../components/PageHero'
import { Ico } from '../components/Icons'
import { entrar } from '../services/api'
import { salvarSessao } from '../services/sessao'
import { destinoPadrao } from '../services/papeis'
import useSessao from '../services/useSessao'

export default function Entrar() {
  const sessao = useSessao()
  const navigate = useNavigate()
  const { state } = useLocation()
  const [form, setForm] = useState({ email: '', senha: '' })
  const [estado, setEstado] = useState({ enviando: false, erro: null })
  const campo = (k) => ({ value: form[k], onChange: (e) => setForm({ ...form, [k]: e.target.value }) })

  if (sessao && !estado.enviando) return <Navigate to={state?.de || destinoPadrao(sessao)} replace />

  async function enviar(e) {
    e.preventDefault()
    setEstado({ enviando: true, erro: null })
    try {
      const nova = await entrar(form.email, form.senha)
      salvarSessao(nova)
      navigate(state?.de || destinoPadrao(nova), { replace: true })
    } catch (erro) {
      setForm({ ...form, senha: '' })
      setEstado({ enviando: false, erro })
    }
  }

  return (
    <>
      <PageHero titulo="Entrar" sub="Acesse a sua conta na Velteff" />
      <section className="sec wrap pull">
        <form className="panel form login" onSubmit={enviar}>
          <h2><Ico name="lock" size={22} /> Entrar na conta</h2>
          <label className="field">E-mail<input required type="email" maxLength={150} autoComplete="username" {...campo('email')} /></label>
          <label className="field">Senha<input required type="password" maxLength={200} autoComplete="current-password" {...campo('senha')} /></label>
          {state?.de && !estado.erro && (
            <p className="alert info" role="status">
              {state.de === '/anunciar' ? 'Para anunciar o seu imóvel, entre na sua conta ou crie uma.' : 'Faça login para acessar essa página.'}
            </p>
          )}
          {estado.erro && <p className="alert bad" role="alert">{estado.erro.message}</p>}
          <button className="btn block" disabled={estado.enviando}>{estado.enviando ? 'Entrando…' : 'Entrar'}</button>
          <p className="troca">Ainda não tem conta? <Link to="/cadastro" state={state}>Cadastre-se</Link></p>
        </form>
      </section>
    </>
  )
}
