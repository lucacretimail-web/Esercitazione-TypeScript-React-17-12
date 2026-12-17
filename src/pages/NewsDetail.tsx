import { Link, useParams } from 'react-router'
import { getArticleUrl } from '../api/news'
import FetchError from '../components/FetchError'
import Loading from '../components/Loading'
import Message from '../components/Message'
import NewsImage from '../components/NewsImage'
import SaveButton from '../components/SaveButton'
import { useFetch } from '../hooks/use-fetch'
import type { News } from '../types/news'
import { formatDate } from '../utils/date'
import './NewsDetail.css'

// NewsDetail: legge l'id dalla rotta e richiede quella notizia all'API, quindi funziona anche aprendo l'indirizzo da solo
export default function NewsDetail() {
  // Per TypeScript il parametro può mancare; qui c'è sempre, perché senza id questa rotta non corrisponde
  const { newsId = '' } = useParams<{ newsId: string }>()
  const { state, retry } = useFetch<News>(getArticleUrl(newsId))

  if (state.status === 'loading') return <Loading />
  if (state.status === 'error') return <FetchError headingLevel="h1" onRetry={retry} />
  if (state.status === 'not-found') {
    return (
      <Message title="Questa notizia non c’è" headingLevel="h1">
        <p>L’indirizzo è sbagliato, o la testata l’ha ritirata.</p>
        <Link className="btn btn-primary" to="/">
          Ultime notizie
        </Link>
      </Message>
    )
  }

  // Da qui status può essere solo 'ok', quindi TypeScript sa che data esiste
  const news = state.data

  return (
    <article className="news-detail glass">
      <NewsImage src={news.image_url} isPriority />
      <div className="news-detail__text">
        <h1 lang="en">{news.title}</h1>
        <p className="news-detail__summary" lang="en">
          {news.summary}
        </p>
        <div className="news-detail__actions">
          <a className="btn btn-primary" href={news.url} target="_blank" rel="noreferrer">
            Leggi su {news.news_site}
            <span className="visually-hidden"> (si apre in una nuova scheda)</span>
          </a>
          <SaveButton news={news} />
        </div>
      </div>

      {/* Dati della notizia: lanci ed eventi compaiono solo se l'API ne collega almeno uno */}
      <dl className="news-detail__facts">
        <div>
          <dt>Autori</dt>
          <dd>{news.authors.map((author) => author.name).join(', ') || 'Non indicati'}</dd>
        </div>
        <div>
          <dt>Pubblicata</dt>
          <dd>{formatDate(news.published_at)}</dd>
        </div>
        <div>
          <dt>Aggiornata</dt>
          <dd>{formatDate(news.updated_at)}</dd>
        </div>
        {news.launches.length > 0 && (
          <div>
            <dt>Lanci collegati</dt>
            <dd>{news.launches.length}</dd>
          </div>
        )}
        {news.events.length > 0 && (
          <div>
            <dt>Eventi collegati</dt>
            <dd>{news.events.length}</dd>
          </div>
        )}
      </dl>
    </article>
  )
}
