import './Message.css'

interface MessageProps {
  title: string
  headingLevel: 'h1' | 'h2'
  children: React.ReactNode
}

// Message: lastra di vetro al posto del contenuto quando manca (errore, nessun risultato, pagina inesistente); dentro, cosa fare. Il titolo è h1 solo se la pagina non ne ha un altro
export default function Message({ title, headingLevel: Heading, children }: MessageProps) {
  return (
    <section className="message glass">
      <Heading className="message__title">{title}</Heading>
      {children}
    </section>
  )
}
