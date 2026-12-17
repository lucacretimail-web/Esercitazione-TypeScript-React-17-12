import { useEffect, useState } from 'react'

// Stato della richiesta: i dati esistono solo con 'ok', quindi TypeScript obbliga a controllare status prima di leggerli. Una voce per stato, così ogni return anticipato di chi lo usa ne esclude una
type FetchState<T> =
  | { status: 'loading' }
  | { status: 'not-found' }
  | { status: 'error' }
  | { status: 'ok'; data: T }

// useFetch: legge un indirizzo e ne restituisce lo stato; T è il tipo della risposta e lo decide chi chiama
export function useFetch<T>(url: string) {
  const [state, setState] = useState<FetchState<T>>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  // Richiesta: riparte quando cambia l'indirizzo o si riprova; il cleanup annulla quella vecchia
  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      setState({ status: 'loading' })
      try {
        const response = await fetch(url, { signal: controller.signal })
        if (response.status === 404) {
          setState({ status: 'not-found' })
          return
        }
        if (!response.ok) throw new Error(`Spaceflight News API: HTTP ${response.status}`)
        const data: T = await response.json()
        setState({ status: 'ok', data })
      } catch {
        // Una richiesta annullata non è un errore: è stata sostituita da una nuova
        if (!controller.signal.aborted) setState({ status: 'error' })
      }
    }

    load()
    return () => controller.abort()
  }, [url, attempt])

  // Riprova: cambia il contatore, quindi l'effetto rifà la stessa richiesta
  function retry() {
    setAttempt((count) => count + 1)
  }

  return { state, retry }
}
