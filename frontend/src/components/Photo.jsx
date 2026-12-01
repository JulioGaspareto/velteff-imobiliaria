import { useState } from 'react'
import { Ico } from './Icons'
import { fotoUrl } from '../services/api'

export default function Photo({ src, alt, className = 'ph', children }) {
  const [falhou, setFalhou] = useState(!src)
  return (
    <div className={className}>
      {children}
      {falhou ? (
        <Ico name="home" size={44} />
      ) : (
        <img src={fotoUrl(src)} alt={alt} loading="lazy" onError={() => setFalhou(true)} />
      )}
    </div>
  )
}
