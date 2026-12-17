import { Button, Col, Row } from 'react-bootstrap'
import { useSearchParams } from 'react-router'
import { getArticlesUrl, parsePage } from '../api/news'
import FetchError from '../components/FetchError'
import Loading from '../components/Loading'
import Message from '../components/Message'
import NewsCard from '../components/NewsCard'
import SearchForm from '../components/SearchForm'
import { useFetch } from '../hooks/use-fetch'
import type { ArticlesResponse } from '../types/news'
import './Home.css'

// Home: le ultime notizie, con ricerca e pagine. Tutte e due stanno nell'indirizzo (/?cerca=artemis&pagina=2), così «Indietro» dal dettaglio ritrova lo stesso elenco
export default function Home() {
  const [searchParams, setSearchParams] = useSearchParams()
  const search = searchParams.get('cerca') ?? ''
  const page = parsePage(searchParams.get('pagina'))
  const { state, retry } = useFetch<ArticlesResponse>(getArticlesUrl(search, page))

  // Cambia elenco: nell'indirizzo entrano solo i valori diversi da quelli di partenza
  function showList(newSearch: string, newPage: number) {
    const params = new URLSearchParams()
    if (newSearch) params.set('cerca', newSearch)
    if (newPage > 1) params.set('pagina', String(newPage))
    setSearchParams(params)
  }

  return (
    <>
      {/* Apertura: titolo e ricerca; la key fa ripartire il campo dal testo dell'indirizzo quando si va avanti e indietro */}
      <section className="home-intro">
        <div>
          <h1>Notizie dallo spazio</h1>
          <p>Lanci, missioni e scoperte, dalle testate che li seguono ogni giorno.</p>
        </div>
        <SearchForm key={search} initialText={search} onSearch={(text) => showList(text, 1)} />
      </section>

      {state.status === 'loading' && <Loading />}
      {(state.status === 'error' || state.status === 'not-found') && <FetchError headingLevel="h2" onRetry={retry} />}

      {state.status === 'ok' && (
        <>
          {search && (
            <p role="status">
              {state.data.count.toLocaleString('it-IT')} notizie per «{search}»
            </p>
          )}

          {/* Elenco vuoto: la ricerca non trova niente, o l'indirizzo chiede una pagina oltre l'ultima */}
          {state.data.results.length === 0 && (
            <Message
              title={state.data.count === 0 ? 'Nessuna notizia trovata' : `Le notizie finiscono prima di pagina ${page}`}
              headingLevel="h2"
            >
              <p>Prova con un’altra parola in inglese, o torna alle ultime notizie.</p>
              <Button onClick={() => showList('', 1)}>Ultime notizie</Button>
            </Message>
          )}

          {/* Notizie: la prima, la più recente della pagina, sta in apertura a tutta larghezza */}
          <Row className="g-3">
            {state.data.results.map((news, index) => {
              const isLead = index === 0
              return (
                <Col key={news.id} xs={12} md={isLead ? 12 : 6} lg={isLead ? 12 : 4}>
                  <NewsCard news={news} isLead={isLead} />
                </Col>
              )
            })}
          </Row>

          {/* Pagine: next e previous dell'API dicono se c'è altro */}
          {(state.data.previous || state.data.next) && (
            <nav className="pager glass" aria-label="Pagine delle notizie">
              <Button variant="glass" disabled={!state.data.previous} onClick={() => showList(search, page - 1)}>
                Più recenti
              </Button>
              <span>Pagina {page}</span>
              <Button variant="glass" disabled={!state.data.next} onClick={() => showList(search, page + 1)}>
                Meno recenti
              </Button>
            </nav>
          )}
        </>
      )}
    </>
  )
}
