const CHAVE = 'velteff_sessao'

function ler() {
  try {
    return JSON.parse(sessionStorage.getItem(CHAVE))
  } catch {
    return null
  }
}

export function lerSessao() {
  const sessao = ler()
  if (!sessao?.token || !sessao.expira_em) return null
  if (new Date(sessao.expira_em).getTime() <= Date.now()) {
    encerrarSessao()
    return null
  }
  return sessao
}

export function salvarSessao({ token, expira_em, usuario }) {
  try {
    sessionStorage.setItem(CHAVE, JSON.stringify({ token, expira_em, usuario }))
  } catch {
    return
  }
  window.dispatchEvent(new Event('velteff-sessao'))
}

export function atualizarUsuarioSessao(usuario) {
  const sessao = lerSessao()
  if (sessao) salvarSessao({ ...sessao, usuario: { ...sessao.usuario, ...usuario } })
}

export function encerrarSessao() {
  try {
    sessionStorage.removeItem(CHAVE)
  } catch {
    return
  }
  window.dispatchEvent(new Event('velteff-sessao'))
}
