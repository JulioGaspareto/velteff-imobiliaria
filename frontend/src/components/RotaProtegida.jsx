import { Navigate, useLocation } from 'react-router-dom'
import useSessao from '../services/useSessao'
import Status from './Status'

export default function RotaProtegida({ papeis, children }) {
  const sessao = useSessao()
  const { pathname } = useLocation()
  if (!sessao) return <Navigate to="/entrar" replace state={{ de: pathname }} />
  if (papeis && !papeis.includes(sessao.usuario?.papel)) {
    return <Status error={{ message: 'Esta área é só para a equipe da Velteff.', status: 404 }} />
  }
  return children
}
