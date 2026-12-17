import { Link } from 'react-router'
import Message from '../components/Message'
import SaveButton from '../components/SaveButton'
import { useAppSelector } from '../store/hooks'
import './Favourites.css'

// Favourites: le notizie salvate, lette dallo store senza altre chiamate
export default function Favourites() {
  const favourites = useAppSelector((state) => state.favourites.list)

  if (favourites.length === 0) {
    return (
      <Message title="Nessun preferito" headingLevel="h1">
        <p>Premi «Salva» su una notizia per ritrovarla qui.</p>
        <Link className="btn btn-primary" to="/">
          Ultime notizie
        </Link>
      </Message>
    )
  }

  return (
    <section className="favourites glass">
      <h1>Preferiti</h1>
      <ul>
        {favourites.map((news) => (
          <li key={news.id}>
            <div>
              <Link to={`/notizie/${news.id}`} lang="en">
                {news.title}
              </Link>
              <p>{news.news_site}</p>
            </div>
            <SaveButton news={news} />
          </li>
        ))}
      </ul>
    </section>
  )
}
