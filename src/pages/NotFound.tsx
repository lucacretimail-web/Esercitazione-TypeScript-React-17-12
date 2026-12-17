import { Link } from 'react-router'
import Message from '../components/Message'

// NotFound: ogni indirizzo che non corrisponde a una rotta
export default function NotFound() {
  return (
    <Message title="Questa pagina non esiste" headingLevel="h1">
      <p>Controlla l’indirizzo, o riparti dalle ultime notizie.</p>
      <Link className="btn btn-primary" to="/">
        Ultime notizie
      </Link>
    </Message>
  )
}
