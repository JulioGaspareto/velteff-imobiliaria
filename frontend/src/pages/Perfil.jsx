import { useEffect, useState } from 'react'
import PageHero from '../components/PageHero'
import Status from '../components/Status'
import { Ico } from '../components/Icons'
import useAsync from '../services/useAsync'
import { lerPerfil, salvarPerfil, trocarSenha } from '../services/api'
import { atualizarUsuarioSessao } from '../services/sessao'
import { LIMITES, semNumeros, valorLimitado, erroSoLetras } from '../services/validacao'

const PAPEIS = { admin: 'Administrador', corretor: 'Corretor', cliente: 'Cliente' }
const SENHA_VAZIA = { senhaAtual: '', novaSenha: '', confirmarSenha: '' }

function Aviso({ estado }) {
  if (estado.ok) return <p className="alert ok" role="status">{estado.ok}</p>
  if (!estado.erro) return null
  return (
    <div className="alert bad" role="alert">
      {estado.erro.message}
      {estado.erro.detalhes?.length > 0 && <ul>{estado.erro.detalhes.map((d) => <li key={d}>{d}</li>)}</ul>}
    </div>
  )
}

function MeusDados({ perfil }) {
  const [f, setF] = useState({ nome: perfil.nome, telefone: perfil.telefone || '' })
  const [erros, setErros] = useState({})
  const [estado, setEstado] = useState({ enviando: false, ok: '', erro: null })
  const c = (k) => ({
    value: f[k],
    onChange: (e) => setF({ ...f, [k]: k === 'nome' ? semNumeros(valorLimitado(e.target)) : valorLimitado(e.target) }),
  })

  async function enviar(e) {
    e.preventDefault()
    const novos = { nome: erroSoLetras(f.nome, 'O nome', LIMITES.nome) }
    const digitos = f.telefone.replace(/\D/g, '')
    if (f.telefone.trim() && (digitos.length < 10 || digitos.length > 11)) novos.telefone = 'Informe o telefone com DDD (10 ou 11 dígitos).'
    setErros(novos)
    if (Object.values(novos).some(Boolean)) return
    setEstado({ enviando: true, ok: '', erro: null })
    try {
      const { usuario } = await salvarPerfil(f)
      atualizarUsuarioSessao(usuario)
      setF({ nome: usuario.nome, telefone: usuario.telefone || '' })
      setEstado({ enviando: false, ok: 'Dados salvos!', erro: null })
    } catch (erro) {
      setEstado({ enviando: false, ok: '', erro })
    }
  }

  return (
    <form className="panel form" onSubmit={enviar} noValidate>
      <h2><Ico name="users" size={22} /> Meus dados</h2>
      <label className="field">Nome completo<input required maxLength={LIMITES.nome.max} autoComplete="name" {...c('nome')} />{erros.nome && <span className="err">{erros.nome}</span>}</label>
      <label className="field">E-mail<input type="email" value={perfil.email} disabled readOnly /><span className="count">o e-mail não pode ser alterado</span></label>
      <label className="field">Telefone<input type="tel" maxLength={20} autoComplete="tel" placeholder="(48) 99999-0000" {...c('telefone')} />{erros.telefone && <span className="err">{erros.telefone}</span>}</label>
      <p className="hint">Tipo de conta: <b>{PAPEIS[perfil.papel] || perfil.papel}</b></p>
      <Aviso estado={estado} />
      <button className="btn block" disabled={estado.enviando}>{estado.enviando ? 'Salvando…' : 'Salvar dados'}</button>
    </form>
  )
}

function AlterarSenha() {
  const [f, setF] = useState(SENHA_VAZIA)
  const [erros, setErros] = useState({})
  const [estado, setEstado] = useState({ enviando: false, ok: '', erro: null })
  const c = (k) => ({ value: f[k], onChange: (e) => setF({ ...f, [k]: e.target.value }) })

  async function enviar(e) {
    e.preventDefault()
    const novos = {}
    if (!f.senhaAtual) novos.senhaAtual = 'Informe a senha atual.'
    if (f.novaSenha.length < 8) novos.novaSenha = 'A nova senha deve ter pelo menos 8 caracteres.'
    else if (f.novaSenha !== f.confirmarSenha) novos.confirmarSenha = 'As senhas não conferem.'
    setErros(novos)
    if (Object.values(novos).some(Boolean)) return
    setEstado({ enviando: true, ok: '', erro: null })
    try {
      await trocarSenha(f)
      setF(SENHA_VAZIA)
      setEstado({ enviando: false, ok: 'Senha alterada! Use a nova senha no próximo login.', erro: null })
    } catch (erro) {
      setF({ ...f, senhaAtual: '' })
      setEstado({ enviando: false, ok: '', erro })
    }
  }

  const erro = (k) => erros[k] && <span className="err">{erros[k]}</span>

  return (
    <form className="panel form" onSubmit={enviar} noValidate>
      <h2><Ico name="lock" size={22} /> Alterar senha</h2>
      <label className="field">Senha atual<input type="password" maxLength={200} autoComplete="current-password" {...c('senhaAtual')} />{erro('senhaAtual')}</label>
      <label className="field">Nova senha<input type="password" maxLength={200} autoComplete="new-password" {...c('novaSenha')} /><span className="count">mínimo de 8 caracteres</span>{erro('novaSenha')}</label>
      <label className="field">Confirme a nova senha<input type="password" maxLength={200} autoComplete="new-password" {...c('confirmarSenha')} />{erro('confirmarSenha')}</label>
      <Aviso estado={estado} />
      <button className="btn block" disabled={estado.enviando}>{estado.enviando ? 'Alterando…' : 'Alterar senha'}</button>
    </form>
  )
}

export default function Perfil() {
  const { loading, data, error, retry } = useAsync(lerPerfil, [])

  useEffect(() => {
    if (data) atualizarUsuarioSessao(data)
  }, [data])

  return (
    <>
      <PageHero titulo="Meu perfil" sub="Atualize os seus dados e a sua senha" />
      <section className="sec wrap pull">
        <Status loading={loading} error={error} retry={retry}>
          {data && (
            <div className="perfil">
              <MeusDados perfil={data} />
              <AlterarSenha />
            </div>
          )}
        </Status>
      </section>
    </>
  )
}
