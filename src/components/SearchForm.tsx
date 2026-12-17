import { useState } from 'react'
import { Button, Form } from 'react-bootstrap'
import './SearchForm.css'

interface SearchFormProps {
  initialText: string
  onSearch: (text: string) => void
}

// SearchForm: tiene il testo mentre si scrive e lo consegna alla pagina solo all'invio; inviato vuoto, toglie la ricerca
export default function SearchForm({ initialText, onSearch }: SearchFormProps) {
  const [text, setText] = useState(initialText)

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    setText(event.target.value)
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSearch(text.trim())
  }

  return (
    <Form className="search-form" role="search" onSubmit={handleSubmit}>
      <Form.Group controlId="search-news">
        <Form.Label>Cerca negli articoli, scritti in inglese</Form.Label>
        <div className="search-form__row">
          <Form.Control type="search" placeholder="Es. Artemis" value={text} onChange={handleChange} />
          <Button type="submit">Cerca</Button>
        </div>
      </Form.Group>
    </Form>
  )
}
