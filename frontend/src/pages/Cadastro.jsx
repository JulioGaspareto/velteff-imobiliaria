import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import PageHero from '../components/PageHero'
import { Ico } from '../components/Icons'
import { cadastrar } from '../services/api'
import { salvarSessao } from '../services/sessao'
import { destinoPadrao } from '../services/papeis'
import { LIMITES, semNumeros, valorLimitado, erroSoLetras } from '../services/validacao'
import useSessao from '../services/useSessao'

const VAZIO = { nome: '', email: '', telefone: '', senha: '', confirmarSenha: '' }

function validar(f) {
  const erros = { nome: erroSoLetras(f.nome, 'O nome', LIMITES.nome) }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) erros.email = 'Informe um e-mail válido.'
  const digitos = f.telefone.replace(/\D/g, '')
  if (digitos.length < 10 || digitos.length > 11) erros.telefone = 'Informe o telefone com DDD (10 ou 11 dígitos).'
  if (f.senha.length < 8) erros.senha = 'A senha deve ter pelo menos 8 caracteres.'
  else if (f.senha !== f.confirmarSenha) erros.confirmarSenha = 'As senhas não conferem.'
  return erros
}

export default function Cadastro() {
  const sessao = useSessao()
  const navigate = useNavigate()
  const { state } = useLocation()
  const [f, setF] = useState(VAZIO)
  const [erros, setErros] = useState({})
  const [estado, setEstado] = useState({ enviando: false, erro: null })
  const c = (k) => ({
    value: f[k],
    onChange: (e) => setF({ ...f, [k]: k === 'nome' ? semNumeros(valorLimitado(e.target)) : valorLimitado(e.target) }),
  })

  if (sessao && !estado.enviando) return <Navigate to={state?.de || destinoPadrao(sessao)} replace />

  async function enviar(e) {
    e.preventDefault()
    const novos = validar(f)
    setErros(novos)
    if (Object.values(novos).some(Boolean)) return
    setEstado({ enviando: true, erro: null })
    try {
      const nova = await cadastrar(f)
      salvarSessao(nova)
      navigate(state?.de || destinoPadrao(nova), { replace: true })
    } catch (erro) {
      setF({ ...f, senha: '', confirmarSenha: '' })
      setEstado({ enviando: false, erro })
    }
  }

  const erro = (k) => erros[k] && <span className="err">{erros[k]}</span>

  return (
    <>
      <PageHero titulo="Criar conta" sub="Cadastre-se para acompanhar os imóveis da Velteff" />
      <section className="sec wrap pull">
        <form className="panel form login" onSubmit={enviar} noValidate>
          <h2><Ico name="users" size={22} /> Criar conta</h2>
          <label className="field">Nome completo *<input required maxLength={LIMITES.nome.max} autoComplete="name" {...c('nome')} />{erro('nome')}</label>
          <label className="field">E-mail *<input required type="email" maxLength={150} autoComplete="email" {...c('email')} />{erro('email')}</label>
          <label className="field">Telefone *<input required type="tel" maxLength={20} autoComplete="tel" placeholder="(48) 99999-0000" {...c('telefone')} />{erro('telefone')}</label>
          <label className="field">Senha *<input required type="password" minLength={8} maxLength={200} autoComplete="new-password" {...c('senha')} /><span className="count">mínimo de 8 caracteres</span>{erro('senha')}</label>
          <label className="field">Confirme a senha *<input required type="password" maxLength={200} autoComplete="new-password" {...c('confirmarSenha')} />{erro('confirmarSenha')}</label>
          {estado.erro && (
            <div className="alert bad" role="alert">
              {estado.erro.message}
              {estado.erro.detalhes?.length > 0 && <ul>{estado.erro.detalhes.map((d) => <li key={d}>{d}</li>)}</ul>}
            </div>
          )}
          <button className="btn block" disabled={estado.enviando}>{estado.enviando ? 'Criando conta…' : 'Criar conta'}</button>
          <p className="troca">Já tem conta? <Link to="/entrar" state={state}>Entrar</Link></p>
        </form>
      </section>
    </>
  )
}
