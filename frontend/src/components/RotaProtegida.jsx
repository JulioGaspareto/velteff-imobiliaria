import { Navigate, useLocation } from 'react-router-dom'
import useSessao from '../services/useSessao'

export default function RotaProtegida({ children }) {
  const sessao = useSessao()
  const { pathname } = useLocation()
  if (!sessao) return <Navigate to="/entrar" replace state={{ de: pathname }} />
  return children
}
