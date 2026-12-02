import { useNavigate } from 'react-router-dom'
import PageHero from '../components/PageHero'
import FormImovel from '../components/FormImovel'

export default function Anunciar() {
  const navigate = useNavigate()
  return (
    <>
      <PageHero titulo="Anuncie seu imóvel" sub="Quer vender ou alugar? Um corretor da Velteff cuida de tudo para você" />
      <section className="sec wrap pull">
        <FormImovel
          corretorObrigatorio
          textoBotao="Publicar anúncio"
          textoEnviando="Publicando…"
          aoCriar={(criado) => navigate(`/imoveis/${criado.id}`, { state: { publicado: true } })}
          cabecalho={
            <>
              <h2>Conte sobre o seu imóvel</h2>
              <p className="hint">Escolha o corretor da Velteff que vai ficar responsável pela negociação. O anúncio aparece no site assim que você publicar, com o contato do corretor escolhido.</p>
            </>
          }
        />
      </section>
    </>
  )
}
