export const EQUIPE = ['admin', 'corretor']

export const ehEquipe = (sessao) => EQUIPE.includes(sessao?.usuario?.papel)

export const destinoPadrao = (sessao) => (ehEquipe(sessao) ? '/admin/imoveis/novo' : '/')
