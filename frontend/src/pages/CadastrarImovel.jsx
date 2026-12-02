import { useNavigate } from 'react-router-dom'
import PageHero from '../components/PageHero'
import FormImovel from '../components/FormImovel'

export default function CadastrarImovel() {
  const navigate = useNavigate()
  return (
    <>
      <PageHero titulo="Cadastrar imóvel" sub="Preencha os dados e adicione as fotos do imóvel" />
      <section className="sec wrap pull">
        <FormImovel
          textoBotao="Cadastrar imóvel"
          textoEnviando="Salvando…"
          aoCriar={(criado) => navigate(`/imoveis/${criado.id}`, { state: { publicado: true } })}
        />
      </section>
    </>
  )
}
