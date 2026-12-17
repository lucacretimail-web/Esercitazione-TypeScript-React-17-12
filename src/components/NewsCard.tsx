import { Card } from 'react-bootstrap'
import { Link } from 'react-router'
import type { News } from '../types/news'
import { formatDate } from '../utils/date'
import NewsImage from './NewsImage'
import SaveButton from './SaveButton'
import './NewsCard.css'

interface NewsCardProps {
  news: News
  isLead: boolean
}

// NewsCard: una notizia dell'elenco; il link del titolo copre tutta la card (stretched-link), quella in apertura è più grande
export default function NewsCard({ news, isLead }: NewsCardProps) {
  return (
    <Card as="article" className={`news-card glass ${isLead ? 'news-card--lead' : ''}`}>
      <NewsImage src={news.image_url} isPriority={isLead} />
      <Card.Body>
        <Card.Title as="h2" lang="en">
          <Link className="stretched-link" to={`/notizie/${news.id}`}>
            {news.title}
          </Link>
        </Card.Title>
        <p className="news-card__source">
          {news.news_site}, {formatDate(news.published_at)}
        </p>
        <Card.Text lang="en">{news.summary}</Card.Text>
        <SaveButton news={news} />
      </Card.Body>
    </Card>
  )
}
