# Kármán: notizie dallo spazio

App in React e TypeScript che raccoglie le notizie su lanci, missioni e scoperte dalla
[Spaceflight News API](https://api.spaceflightnewsapi.net/v4/docs/). La home elenca le ultime e permette di cercarle;
la pagina di dettaglio richiede all'API la notizia scelta e ne mostra foto, riassunto, autori e date. Le notizie si
possono salvare nei preferiti.

Esercitazione W11-D4 del master EPICODE: componenti, hook, rotte e Redux tipizzati. Il nome viene dalla linea di
Kármán, il confine dello spazio a 100 km di quota.

---

## ▶️ Avvio

Serve Node 20.19 o più recente (lo chiede Vite 8). L'API è gratuita e non vuole chiavi.

```bash
npm i
npm run dev      # sviluppo, su http://localhost:5173
npm test         # test automatici (Vitest)
npm run lint     # Oxlint
npm run build    # controllo dei tipi (tsc -b) e versione da pubblicare, in dist/
npm run preview  # prova della build
```

In sviluppo Vite toglie i tipi senza controllarli: gli errori di tipo si vedono nell'editor e con `npm run build`.

---

## 📋 Piano d'azione

| Fase | Cosa | Fatto |
|---|---|---|
| Base | Pagina principale | Elenco delle notizie con componenti `.tsx` e props tipizzate |
| Base | Pagina di dettaglio | Rotta `/notizie/:newsId`, notizia richiesta all'API per id |
| Intermedia | Ricerca e pagine | Nell'indirizzo, così «Indietro» ritrova lo stesso elenco |
| Intermedia | Stati | Caricamento, errore con «Riprova», notizia inesistente, nessun risultato, 404 |
| Avanzata | Preferiti | Redux Toolkit con store, hook e reducer tipizzati |
| Avanzata | Stile | Glassmorphism, responsive, accessibilità |

Scelte tecniche e design sono in [`docs/`](docs/).

---

## 🗂️ Struttura dei file

| Percorso | Cosa contiene |
|---|---|
| `docs/Istruzioni progetto.md` | La consegna |
| `docs/Progettazione.md` | Scelte tecniche, API, rotte, tipi, errori, test |
| `docs/Design system.md` | Idea, colori, vetro, caratteri, contrasti, accessibilità |
| `src/main.tsx` | Stili, `Provider` dello store, `BrowserRouter` |
| `src/App.tsx` | Testata e rotte |
| `src/index.css` | Token, fondo, vetro, pulsanti |
| `src/types/news.ts` | I tipi dei dati dell'API |
| `src/api/news.ts` | Indirizzi dell'API e numero di pagina |
| `src/hooks/use-fetch.ts` | La richiesta, col suo stato |
| `src/store/` | Store, hook tipizzati, slice dei preferiti |
| `src/pages/` | `Home`, `NewsDetail`, `Favourites`, `NotFound` |
| `src/components/` | Testata, ricerca, card, foto, pulsante dei preferiti, messaggi; il CSS accanto a ogni componente |
| `src/**/*.test.ts(x)` | I test, accanto al file che provano |

---

## 🟦 TypeScript

| Dove | Cosa si vede |
|---|---|
| `types/news.ts` | `interface` per i dati, `Pick` per derivare `SavedNews` da `News` |
| `hooks/use-fetch.ts` | Hook generico `useFetch<T>` e unione di stati |
| `components/*.tsx` | `interface` delle props nella firma, senza `React.FC`; `children: React.ReactNode` |
| `components/SearchForm.tsx` | `React.ChangeEvent<HTMLInputElement>`, `React.FormEvent<HTMLFormElement>` |
| `pages/NewsDetail.tsx` | `useParams<{ newsId: string }>()` |
| `store/store.ts`, `store/hooks.ts` | `RootState`, `AppDispatch`, `useSelector.withTypes`, `useDispatch.withTypes` |
| `store/favourites-slice.ts` | `PayloadAction<SavedNews>` |

Lo stato di una richiesta è un'unione: i dati esistono solo quando `status` è `'ok'`, quindi leggerli senza aver
controllato è un errore di compilazione.

```ts
// src/hooks/use-fetch.ts (estratto)
type FetchState<T> =
  | { status: 'loading' }
  | { status: 'not-found' }
  | { status: 'error' }
  | { status: 'ok'; data: T }

// src/pages/NewsDetail.tsx (estratto)
const { newsId = '' } = useParams<{ newsId: string }>()
const { state, retry } = useFetch<News>(getArticleUrl(newsId))

if (state.status === 'loading') return <Loading />
if (state.status === 'error') return <FetchError headingLevel="h1" onRetry={retry} />
```

---

## ⚛️ Componenti e funzioni

| Nome | Cosa fa |
|---|---|
| `Home` | Legge ricerca e pagina dall'indirizzo, mostra l'elenco |
| `NewsDetail` | Richiede la notizia dell'indirizzo e ne mostra i dati |
| `Favourites` | Elenca le notizie salvate, dallo store |
| `NotFound` | Ogni indirizzo che non corrisponde a una rotta |
| `Header` | Nome dell'app e menu, col numero dei preferiti |
| `SearchForm` | Campo controllato; consegna il testo all'invio |
| `NewsCard` | Una notizia dell'elenco; la prima è più grande |
| `NewsImage` | La foto; se non si carica resta il riquadro |
| `SaveButton` | Mette o toglie una notizia dai preferiti |
| `Loading`, `FetchError`, `Message` | Attesa, errore con «Riprova», messaggio con un'azione |
| `useFetch<T>` | Richiesta con stato, annullamento e `retry` |
| `getArticlesUrl`, `getArticleUrl`, `parsePage` | Indirizzi dell'API e numero di pagina valido |
| `formatDate` | Da `2026-12-17T05:00:00Z` a «17 dicembre 2026» |

---

## 🌐 API

| Uso | Chiamata |
|---|---|
| Elenco | `GET /v4/articles/?limit=13&offset=<n>` |
| Ricerca | `GET /v4/articles/?limit=13&offset=<n>&search=<testo>` |
| Una notizia | `GET /v4/articles/<id>/` |

L'API accetta un `offset` fino a 10.000: le pagine raggiungibili sono 770.

---

## 🎨 Design

Dietro al vetro c'è l'orizzonte della Terra all'alba, visto dall'orbita: resta fermo mentre le notizie gli scorrono
davanti. Il carattere è B612, disegnato per gli schermi di cabina degli Airbus.

| Colore | Valore | Uso |
|---|---|---|
| Spazio | `#0A1C40` | Fondo |
| Atmosfera | `#4FA3DC` | Orizzonte |
| Alba | `#FFC08A` | Azione principale, focus |
| Testo | `#F4F8FF` | Testo |
| Testo secondario | `#CDDBEF` | Fonte, data |

```css
/* src/index.css (estratto) */
.glass {
  border: 1px solid var(--glass-line);
  border-radius: var(--radius-glass);
  background: var(--glass-fill);
  box-shadow: var(--glass-shadow);
  backdrop-filter: var(--glass-blur);
}
```

---

## ♿ Accessibilità

- Testo con contrasto di almeno 4,5:1 anche nel punto più chiaro del vetro.
- Focus sempre visibile; pulsanti alti almeno 44 px; si usa tutto da tastiera.
- Titoli e riassunti in inglese segnati con `lang="en"`.
- Caricamento ed errori annunciati agli screen reader.
- Con meno trasparenza o meno movimento nelle impostazioni del sistema, il vetro diventa pieno e le transizioni spariscono.

---

## ✅ Riepilogo requisiti

- [x] Applicazione web in React con TypeScript
- [x] Pagina principale con componenti React in TS
- [x] Pagina di dettaglio con informazioni dinamiche, recuperate dall'API
- [x] Extra: ricerca, pagine, preferiti con Redux, 404, test

---

## ✔️ Verifica

- **Tipi, lint e build:** `npm run build` e `npm run lint` senza errori.
- **Test:** 20 test in 3 file, tutti verdi; `fetch` è simulata.
- **Lighthouse** (mobile, sulla build): accessibilità 100 e buone pratiche 100, su home e dettaglio.
- **Nel browser, con l'API vera:** nessun errore in console sulla home; a 360 px nessuna delle pagine provate (home, ricerca vuota,
  dettaglio) scorre in orizzontale.

I preferiti stanno in memoria: ricaricando la pagina si perdono.
