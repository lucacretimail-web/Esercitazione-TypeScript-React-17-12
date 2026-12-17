import { configureStore } from '@reduxjs/toolkit'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import App from './App'
import favouritesReducer from './store/favourites-slice'
import type { ArticlesResponse, News } from './types/news'

// Dati finti: sono tipizzati, quindi se cambia News il controllo dei tipi segnala anche i test
const news: News = {
  id: 7,
  title: 'Artemis III lands',
  authors: [{ name: 'Ada Rossi' }, { name: 'Jo Blake' }],
  url: 'https://example.com/artemis',
  image_url: 'https://example.com/artemis.jpg',
  news_site: 'SpaceNews',
  summary: 'The crew reached the south pole.',
  published_at: '2026-12-17T12:00:00Z',
  updated_at: '2026-12-18T12:00:00Z',
  featured: false,
  launches: [{ launch_id: 'a1', provider: 'Launch Library 2' }],
  events: [],
}
const list: ArticlesResponse = { count: 40, next: 'https://example.com/next', previous: null, results: [news] }

// Risposta finta: una Response nuova a ogni chiamata, perché il suo corpo si legge una volta sola
function respondWith(body: ArticlesResponse | News | object, status = 200) {
  vi.spyOn(globalThis, 'fetch').mockImplementation(async () => new Response(JSON.stringify(body), { status }))
}

// App a un indirizzo, con uno store nuovo per ogni test
function renderApp(path: string) {
  const store = configureStore({ reducer: { favourites: favouritesReducer } })
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </Provider>,
  )
  return store
}

function getLastUrl() {
  return String(vi.mocked(fetch).mock.lastCall?.[0])
}

describe('App', () => {
  beforeEach(() => respondWith(list))
  afterEach(() => vi.restoreAllMocks())

  test('la home elenca le notizie, col link al dettaglio', async () => {
    renderApp('/')
    expect(screen.getByRole('status')).toHaveTextContent('Caricamento in corso')
    expect(await screen.findByRole('link', { name: news.title })).toHaveAttribute('href', '/notizie/7')
  })

  test('la ricerca riparte dalla prima pagina', async () => {
    const user = userEvent.setup()
    renderApp('/?pagina=3')
    await user.type(await screen.findByRole('searchbox'), 'moon{Enter}')
    expect(await screen.findByText('40 notizie per «moon»')).toBeInTheDocument()
    expect(getLastUrl()).toContain('offset=0&search=moon')
  })

  test('«Meno recenti» chiede la pagina dopo e tiene la ricerca', async () => {
    const user = userEvent.setup()
    renderApp('/?cerca=moon')
    expect(await screen.findByRole('button', { name: 'Più recenti' })).toBeDisabled()
    await user.click(screen.getByRole('button', { name: 'Meno recenti' }))
    expect(await screen.findByText('Pagina 2')).toBeInTheDocument()
    expect(getLastUrl()).toContain('offset=13&search=moon')
  })

  test('una ricerca senza risultati lo dice e riporta alle ultime notizie', async () => {
    respondWith({ count: 0, next: null, previous: null, results: [] })
    renderApp('/?cerca=zzz')
    expect(await screen.findByRole('heading', { name: 'Nessuna notizia trovata' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Ultime notizie' })).toBeInTheDocument()
  })

  test('il dettaglio richiede la notizia dell’indirizzo e ne mostra i dati', async () => {
    respondWith(news)
    renderApp('/notizie/7')
    expect(await screen.findByRole('heading', { name: news.title, level: 1 })).toBeInTheDocument()
    expect(getLastUrl()).toBe('https://api.spaceflightnewsapi.net/v4/articles/7/')
    expect(screen.getByText('Ada Rossi, Jo Blake')).toBeInTheDocument()
    expect(screen.getByText('17 dicembre 2026')).toBeInTheDocument()
    expect(screen.getByText('Lanci collegati')).toBeInTheDocument()
    expect(screen.queryByText('Eventi collegati')).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Leggi su SpaceNews/ })).toHaveAttribute('href', news.url)
  })

  test('una notizia inesistente non è un errore del servizio', async () => {
    respondWith({ detail: 'Not found.' }, 404)
    renderApp('/notizie/999')
    expect(await screen.findByRole('heading', { name: 'Questa notizia non c’è' })).toBeInTheDocument()
  })

  test('se il servizio non risponde, «Riprova» rifà la richiesta', async () => {
    const user = userEvent.setup()
    respondWith({}, 500)
    renderApp('/notizie/7')
    expect(await screen.findByRole('alert')).toHaveTextContent('non risponde')
    respondWith(news)
    await user.click(screen.getByRole('button', { name: 'Riprova' }))
    expect(await screen.findByRole('heading', { name: news.title })).toBeInTheDocument()
  })

  test('si salva una notizia, la si ritrova nei preferiti e la si toglie', async () => {
    const user = userEvent.setup()
    const store = renderApp('/')
    await user.click(await screen.findByRole('button', { name: /^Salva/ }))
    expect(store.getState().favourites.list).toEqual([{ id: 7, title: news.title, news_site: 'SpaceNews' }])

    await user.click(screen.getByRole('link', { name: 'Preferiti (1)' }))
    expect(screen.getByRole('link', { name: news.title })).toHaveAttribute('href', '/notizie/7')
    await user.click(screen.getByRole('button', { name: /^Togli dai preferiti/ }))
    expect(screen.getByRole('heading', { name: 'Nessun preferito' })).toBeInTheDocument()
  })

  test('un indirizzo sconosciuto porta alla 404', () => {
    renderApp('/notizie')
    expect(screen.getByRole('heading', { name: 'Questa pagina non esiste' })).toBeInTheDocument()
  })
})
