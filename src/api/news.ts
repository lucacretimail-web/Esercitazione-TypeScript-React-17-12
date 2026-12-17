const API_URL = 'https://api.spaceflightnewsapi.net/v4/articles/'

// 13 = la notizia in apertura più 12 card, che riempiono le righe sia da 2 sia da 3 colonne
const PAGE_SIZE = 13

// L'API rifiuta con un 400 gli offset oltre 10.000
const MAX_OFFSET = 10_000
const LAST_PAGE = Math.floor(MAX_OFFSET / PAGE_SIZE) + 1

// Numero di pagina dall'indirizzo: è testo scritto da chiunque, quindi torna sempre un intero fra 1 e LAST_PAGE
export function parsePage(param: string | null): number {
  const page = Math.trunc(Number(param)) || 1
  return Math.min(Math.max(page, 1), LAST_PAGE)
}

// Indirizzo dell'elenco: la pagina diventa l'offset, la ricerca entra solo se c'è
export function getArticlesUrl(search: string, page: number): string {
  const params = new URLSearchParams({
    limit: String(PAGE_SIZE),
    offset: String((page - 1) * PAGE_SIZE),
  })
  if (search) params.set('search', search)
  return `${API_URL}?${params}`
}

// Indirizzo di una sola notizia
export function getArticleUrl(newsId: string): string {
  return `${API_URL}${encodeURIComponent(newsId)}/`
}
