import { useEffect, useState } from 'react'
import { lerSessao } from './sessao'

export default function useSessao() {
  const [sessao, setSessao] = useState(lerSessao)

  useEffect(() => {
    const atualizar = () => setSessao(lerSessao())
    window.addEventListener('velteff-sessao', atualizar)
    return () => window.removeEventListener('velteff-sessao', atualizar)
  }, [])

  return sessao
}
