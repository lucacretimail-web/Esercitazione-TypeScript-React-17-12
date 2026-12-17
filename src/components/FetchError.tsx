import { Button } from 'react-bootstrap'
import Message from './Message'

interface FetchErrorProps {
  headingLevel: 'h1' | 'h2'
  onRetry: () => void
}

// FetchError: la richiesta non è riuscita; role="alert" perché compare da solo, e «Riprova» la rifà
export default function FetchError({ headingLevel, onRetry }: FetchErrorProps) {
  return (
    <div role="alert">
      <Message title="Il servizio delle notizie non risponde" headingLevel={headingLevel}>
        <p>Controlla la connessione, poi riprova.</p>
        <Button onClick={onRetry}>Riprova</Button>
      </Message>
    </div>
  )
}
