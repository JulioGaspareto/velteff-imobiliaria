import { useState } from 'react'
import PageHero from '../components/PageHero'
import { Ico } from '../components/Icons'
import { enviarOferta } from '../services/api'
import { LIMITES, semNumeros, valorLimitado, erroSoLetras } from '../services/validacao'

const TIPOS = ['apartamento', 'casa', 'cobertura', 'terreno', 'comercial']
const VAZIO = { nome: '', email: '', telefone: '', finalidade: 'venda', tipo: 'apartamento', bairro: '', cidade: 'Florianópolis', valorPretendido: '', area: '', quartos: '', descricao: '' }
const SO_LETRAS = ['nome', 'bairro', 'cidade']

export default function Anunciar() {
  const [f, setF] = useState(VAZIO)
  const [erros, setErros] = useState({})
  const [estado, setEstado] = useState({ enviando: false, ok: false, erro: null })
  const c = (k) => ({
    value: f[k],
    onChange: (e) => setF({ ...f, [k]: SO_LETRAS.includes(k) ? semNumeros(valorLimitado(e.target)) : valorLimitado(e.target) }),
  })

  function validar() {
    const novos = {
      nome: erroSoLetras(f.nome, 'O nome', LIMITES.nome),
      bairro: erroSoLetras(f.bairro, 'O bairro', LIMITES.local),
      cidade: erroSoLetras(f.cidade, 'A cidade', LIMITES.local),
    }
    setErros(novos)
    return !Object.values(novos).some(Boolean)
  }

  async function enviar(e) {
    e.preventDefault()
    if (!validar()) return
    setEstado({ enviando: true, ok: false, erro: null })
    try {
      await enviarOferta(Object.fromEntries(Object.entries(f).filter(([, v]) => v !== '')))
      setF(VAZIO)
      setEstado({ enviando: false, ok: true, erro: null })
    } catch (erro) {
      setEstado({ enviando: false, ok: false, erro })
    }
  }

  return (
    <>
      <PageHero titulo="Anuncie seu imóvel" sub="Quer vender ou alugar? A Velteff cuida de tudo para você" />
      <section className="sec wrap pull">
        <form className="panel form narrow" onSubmit={enviar}>
          <h2>Conte sobre o seu imóvel</h2>
          <p className="hint">Preencha os dados abaixo. Um corretor vai entrar em contato para avaliar o imóvel e combinar a visita.</p>
          <div className="grid2">
            <label className="field">Seu nome *<input required maxLength={LIMITES.nome.max} autoComplete="name" {...c('nome')} />{erros.nome && <span className="err">{erros.nome}</span>}</label>
            <label className="field">Seu e-mail *<input required type="email" maxLength={150} autoComplete="email" {...c('email')} /></label>
            <label className="field">Telefone *<input required type="tel" maxLength={20} autoComplete="tel" placeholder="(48) 99999-0000" {...c('telefone')} /></label>
            <label className="field">Você quer *
              <select {...c('finalidade')}><option value="venda">Vender</option><option value="aluguel">Alugar</option></select>
            </label>
            <label className="field">Tipo do imóvel *
              <select {...c('tipo')}>{TIPOS.map((t) => <option key={t} value={t}>{t[0].toUpperCase() + t.slice(1)}</option>)}</select>
            </label>
            <label className="field">Valor pretendido (R$)<input type="number" min="1" step="0.01" inputMode="decimal" {...c('valorPretendido')} /></label>
            <label className="field">Bairro *<input required maxLength={LIMITES.local.max} {...c('bairro')} />{erros.bairro && <span className="err">{erros.bairro}</span>}</label>
            <label className="field">Cidade *<input required maxLength={LIMITES.local.max} {...c('cidade')} />{erros.cidade && <span className="err">{erros.cidade}</span>}</label>
            <label className="field">Área (m²)<input type="number" min="1" step="0.01" inputMode="decimal" {...c('area')} /></label>
            <label className="field">Quartos<input type="number" min="0" max="50" {...c('quartos')} /></label>
          </div>
          <label className="field">Descrição
            <textarea maxLength={LIMITES.descricao} placeholder="Conte o que o imóvel tem de melhor" {...c('descricao')} />
            <span className="count">{f.descricao.length}/{LIMITES.descricao}</span>
          </label>
          {estado.ok && <p className="alert ok" role="status">Oferta enviada! Um corretor da Velteff vai entrar em contato em breve.</p>}
          {estado.erro && (
            <div className="alert bad" role="alert">
              {estado.erro.message}
              {estado.erro.detalhes?.length > 0 && <ul>{estado.erro.detalhes.map((d) => <li key={d}>{d}</li>)}</ul>}
            </div>
          )}
          <button className="btn block" disabled={estado.enviando}><Ico name="send" />{estado.enviando ? 'Enviando…' : 'Enviar oferta'}</button>
        </form>
      </section>
    </>
  )
}
