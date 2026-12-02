import { lerSessao, encerrarSessao } from './sessao'

const ORIGEM = import.meta.env.VITE_API_URL || 'http://localhost:3000'
const BASE = `${ORIGEM}/api`

async function req(path, { method = 'GET', body, autenticado = false } = {}) {
  const headers = {}
  if (body !== undefined && !(body instanceof FormData)) headers['Content-Type'] = 'application/json'
  if (autenticado) {
    const sessao = lerSessao()
    if (sessao) headers.Authorization = `Bearer ${sessao.token}`
  }

  let res
  try {
    res = await fetch(BASE + path, {
      method,
      headers,
      body: body === undefined || body instanceof FormData ? body : JSON.stringify(body),
    })
  } catch {
    throw new Error('Não foi possível conectar ao servidor. Verifique se a API está rodando.')
  }

  const data = await res.json().catch(() => null)
  if (!res.ok) {
    if (res.status === 401 && autenticado) encerrarSessao()
    const e = new Error(data?.erro || 'Erro inesperado. Tente novamente.')
    e.detalhes = data?.detalhes || []
    e.status = res.status
    throw e
  }
  return data
}

export function fotoUrl(url) {
  if (!url) return ''
  return url.startsWith('/uploads/') ? ORIGEM + url : url
}

export function listarImoveis(filtros = {}) {
  const q = new URLSearchParams()
  Object.entries(filtros).forEach(([k, v]) => v !== undefined && v !== '' && q.set(k, v))
  const s = q.toString()
  return req(`/imoveis${s ? `?${s}` : ''}`)
}
export const buscarImovel = (id) => req(`/imoveis/${encodeURIComponent(id)}`)
export const enviarContato = (dados) => req('/contatos', { method: 'POST', body: dados })
export const enviarOferta = (dados) => req('/ofertas', { method: 'POST', body: dados })
export const entrar = (email, senha) => req('/auth/login', { method: 'POST', body: { email, senha } })
export const cadastrar = (dados) => req('/auth/cadastro', { method: 'POST', body: dados })
export const lerPerfil = () => req('/auth/eu', { autenticado: true })
export const salvarPerfil = (dados) => req('/auth/eu', { method: 'PATCH', body: dados, autenticado: true })
export const trocarSenha = (dados) => req('/auth/eu/senha', { method: 'PUT', body: dados, autenticado: true })
export const cadastrarImovel = (formData) => req('/imoveis', { method: 'POST', body: formData, autenticado: true })

let cacheCorretores
export function listarCorretores() {
  cacheCorretores ??= req('/corretores').catch((e) => {
    cacheCorretores = undefined
    throw e
  })
  return cacheCorretores
}
