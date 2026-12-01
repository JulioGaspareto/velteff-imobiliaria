import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import PageHero from '../components/PageHero'
import { Ico } from '../components/Icons'
import useAsync from '../services/useAsync'
import { listarCorretores, cadastrarImovel } from '../services/api'
import { LIMITES, semNumeros, valorLimitado, erroSoLetras, erroTitulo } from '../services/validacao'

const TIPOS = ['apartamento', 'casa', 'cobertura', 'terreno', 'comercial']
const VAZIO = { titulo: '', finalidade: 'aluguel', tipo: 'apartamento', preco: '', bairro: '', cidade: 'Florianópolis', quartos: '0', banheiros: '0', vagas: '0', area: '', descricao: '', corretorId: '' }
const MAX_FOTOS = 10
const TAMANHO_MAXIMO = 5 * 1024 * 1024
const TIPOS_FOTO = ['image/jpeg', 'image/png', 'image/webp']
const SO_LETRAS = ['bairro', 'cidade']

export default function CadastrarImovel() {
  const navigate = useNavigate()
  const { data: corretores } = useAsync(listarCorretores, [])
  const [f, setF] = useState(VAZIO)
  const [fotos, setFotos] = useState([])
  const [aviso, setAviso] = useState('')
  const [erros, setErros] = useState({})
  const [estado, setEstado] = useState({ enviando: false, criado: null, erro: null })
  const previews = useMemo(() => fotos.map((x) => URL.createObjectURL(x)), [fotos])
  useEffect(() => () => previews.forEach((u) => URL.revokeObjectURL(u)), [previews])
  const c = (k) => ({
    value: f[k],
    onChange: (e) => setF({ ...f, [k]: SO_LETRAS.includes(k) ? semNumeros(valorLimitado(e.target)) : valorLimitado(e.target) }),
  })

  function addFotos(e) {
    const escolhidas = [...e.target.files]
    const novas = escolhidas.filter((x) => TIPOS_FOTO.includes(x.type) && x.size <= TAMANHO_MAXIMO)
    const ignoradas = escolhidas.length - novas.length
    const total = fotos.length + novas.length
    const avisos = []
    if (ignoradas) avisos.push(`${ignoradas} arquivo(s) ignorado(s): use fotos JPG, PNG ou WebP de até 5 MB.`)
    if (total > MAX_FOTOS) avisos.push(`Só cabem ${MAX_FOTOS} fotos; as excedentes foram ignoradas.`)
    setAviso(avisos.join(' '))
    setFotos([...fotos, ...novas].slice(0, MAX_FOTOS))
    e.target.value = ''
  }

  function validar() {
    const novos = {
      titulo: erroTitulo(f.titulo),
      bairro: erroSoLetras(f.bairro, 'O bairro', LIMITES.local),
      cidade: erroSoLetras(f.cidade, 'A cidade', LIMITES.local),
      fotos: fotos.length === 0 ? 'Adicione pelo menos 1 foto do imóvel.' : '',
    }
    setErros(novos)
    return !Object.values(novos).some(Boolean)
  }

  async function enviar(e) {
    e.preventDefault()
    if (!validar()) return
    setEstado({ enviando: true, criado: null, erro: null })
    const dados = new FormData()
    Object.entries(f).forEach(([k, v]) => v !== '' && dados.append(k, v))
    fotos.forEach((x) => dados.append('fotos', x))
    try {
      const criado = await cadastrarImovel(dados)
      setEstado({ enviando: false, criado, erro: null })
      setF(VAZIO)
      setFotos([])
    } catch (erro) {
      if (erro.status === 401) return navigate('/entrar', { replace: true, state: { de: '/admin/imoveis/novo' } })
      setEstado({ enviando: false, criado: null, erro })
    }
  }

  return (
    <>
      <PageHero titulo="Cadastrar imóvel" sub="Preencha os dados e adicione as fotos do imóvel" />
      <section className="sec wrap pull">
        <form className="panel form narrow" onSubmit={enviar}>
          <label className="field">Título *
            <input required minLength={LIMITES.titulo.min} maxLength={LIMITES.titulo.max} placeholder="Apartamento 2 quartos no Centro" {...c('titulo')} />
            <span className="count">{f.titulo.length}/{LIMITES.titulo.max}</span>
            {erros.titulo && <span className="err">{erros.titulo}</span>}
          </label>
          <div className="grid2">
            <label className="field">Finalidade *
              <select {...c('finalidade')}><option value="aluguel">Aluguel</option><option value="venda">Venda</option></select>
            </label>
            <label className="field">Tipo *
              <select {...c('tipo')}>{TIPOS.map((t) => <option key={t} value={t}>{t[0].toUpperCase() + t.slice(1)}</option>)}</select>
            </label>
            <label className="field">Preço (R$) *<input required type="number" min="1" step="0.01" inputMode="decimal" {...c('preco')} /></label>
            <label className="field">Área (m²)<input type="number" min="1" step="0.01" inputMode="decimal" {...c('area')} /></label>
            <label className="field">Bairro *<input required maxLength={LIMITES.local.max} {...c('bairro')} />{erros.bairro && <span className="err">{erros.bairro}</span>}</label>
            <label className="field">Cidade *<input required maxLength={LIMITES.local.max} {...c('cidade')} />{erros.cidade && <span className="err">{erros.cidade}</span>}</label>
            <label className="field">Quartos<input type="number" min="0" max="50" {...c('quartos')} /></label>
            <label className="field">Banheiros<input type="number" min="0" max="50" {...c('banheiros')} /></label>
            <label className="field">Vagas<input type="number" min="0" max="50" {...c('vagas')} /></label>
            <label className="field">Corretor responsável
              <select {...c('corretorId')}>
                <option value="">Não definido</option>
                {(corretores || []).map((x) => <option key={x.id} value={x.id}>{x.nome}</option>)}
              </select>
            </label>
          </div>
          <label className="field">Descrição
            <textarea maxLength={LIMITES.descricao} {...c('descricao')} />
            <span className="count">{f.descricao.length}/{LIMITES.descricao}</span>
          </label>
          <div className="field">
            <label htmlFor="fotos">Fotos * (de 1 a {MAX_FOTOS}, JPG, PNG ou WebP de até 5 MB; a primeira é a principal)</label>
            <input id="fotos" type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={addFotos} disabled={fotos.length >= MAX_FOTOS} />
            {aviso && <span className="err">{aviso}</span>}
            {erros.fotos && <span className="err">{erros.fotos}</span>}
            {previews.length > 0 && (
              <div className="prevs">
                {previews.map((u, n) => (
                  <div className="prev" key={u}>
                    <img src={u} alt={`Foto ${n + 1}`} />
                    {n === 0 && <span>Principal</span>}
                    <button type="button" aria-label={`Remover foto ${n + 1}`} onClick={() => setFotos(fotos.filter((_, i) => i !== n))}><Ico name="close" size={14} /></button>
                  </div>
                ))}
              </div>
            )}
          </div>
          {estado.criado && (
            <p className="alert ok" role="status">Imóvel cadastrado! <Link to={`/imoveis/${estado.criado.id}`}><u>Ver anúncio</u></Link></p>
          )}
          {estado.erro && (
            <div className="alert bad" role="alert">
              {estado.erro.message}
              {estado.erro.detalhes?.length > 0 && <ul>{estado.erro.detalhes.map((d) => <li key={d}>{d}</li>)}</ul>}
            </div>
          )}
          <button className="btn block" disabled={estado.enviando}>{estado.enviando ? 'Salvando…' : 'Cadastrar imóvel'}</button>
        </form>
      </section>
    </>
  )
}
