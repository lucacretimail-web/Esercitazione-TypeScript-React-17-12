# Progettazione: Kármán (esercitazione TypeScript + React, 17/12)

## Contesto

Kármán raccoglie le notizie sullo spazio dalla Spaceflight News API. La home le elenca, con ricerca e pagine; il dettaglio richiede all'API la notizia dell'indirizzo e ne mostra i dati. Le notizie si possono salvare nei preferiti.

- **Consegna:** [Istruzioni progetto.md](Istruzioni%20progetto.md). Chiede la home e il dettaglio; i preferiti sono un di più, per usare anche Redux tipizzato (slide 12 di W11-D4).
- **Design:** [Design system.md](Design%20system.md).
- **Nome:** la linea di Kármán, a 100 km di quota, è il confine convenzionale dello spazio.

## Decisioni tecniche

| Scelta | Perché |
|---|---|
| Vite col template `react-ts` | È il setup delle slide; `npm run build` lancia `tsc -b` prima della build |
| react-bootstrap | È nelle slide, ha i tipi integrati; il vetro è CSS nostro sopra i suoi componenti |
| React Router, `useParams<{ newsId: string }>()` | Rotta di dettaglio tipizzata |
| Redux Toolkit, solo per i preferiti | Li usano testata, card, dettaglio e pagina dei preferiti: componenti lontani fra loro |
| Notizie in `useFetch`, non in Redux | Ogni elenco serve a una pagina sola |
| Ricerca e pagina nell'indirizzo | «Indietro» dal dettaglio ritrova lo stesso elenco, e il link si può mandare |
| Interfaccia in italiano, codice in inglese | Titoli e riassunti restano in inglese, segnati con `lang="en"` |

## API

Indirizzo base `https://api.spaceflightnewsapi.net/v4/articles/`, gratuito, senza chiave, chiamabile dal browser. Provata il 17/12/2026.

| Uso | Chiamata | Risposta |
|---|---|---|
| Elenco | `GET /?limit=13&offset=<n>` | `ArticlesResponse`: `count`, `next`, `previous`, `results` |
| Ricerca | come sopra, con `&search=<testo>` | Nessun risultato: `count: 0`, `results: []` |
| Una notizia | `GET /<id>/` | `News`; id inesistente: 404 |

- **`offset` si ferma a 10.000:** oltre, l'API risponde 400. Sull'ultima pagina raggiungibile `next` è `null`, quindi «Meno recenti» si spegne da solo; `parsePage` riporta a quella (la 770) un numero più alto scritto nell'indirizzo.
- **13 notizie per pagina:** una in apertura e 12 card, che riempiono le righe sia da due sia da tre colonne.

## Rotte e viste

| Rotta | Vista | Cosa mostra |
|---|---|---|
| `/`, `/?cerca=artemis&pagina=2` | `Home` | Ricerca, notizia in apertura, card, pagine |
| `/notizie/:newsId` | `NewsDetail` | Foto, titolo, riassunto, autori, date, lanci ed eventi collegati, link all'articolo |
| `/preferiti` | `Favourites` | Le notizie salvate |
| `*` | `NotFound` | «Questa pagina non esiste» e il link alla home |

## Componenti

```
main.tsx            Provider (store) → BrowserRouter → App
└─ App              Header + Routes
   ├─ Home          SearchForm, NewsCard × 13
   │  └─ NewsCard   NewsImage, SaveButton
   ├─ NewsDetail    NewsImage, SaveButton
   ├─ Favourites    SaveButton
   └─ NotFound      Message
```

`Loading`, `FetchError` e `Message` prendono il posto del contenuto quando manca: in attesa, dopo un errore, quando non c'è niente da mostrare.

## I tipi

### I dati dell'API: `src/types/news.ts`

`News` e `ArticlesResponse` descrivono le risposte; `SavedNews` nasce da `News` con `Pick`, quindi se cambia un campo di `News` cambia anche lì.

I tipi spariscono nella build e **non controllano i dati veri**: `const data: T = await response.json()` è una promessa a TypeScript, non una verifica.

### La richiesta: `useFetch<T>`

Un hook generico: chi lo chiama dice che cosa aspetta, `useFetch<News>(…)` o `useFetch<ArticlesResponse>(…)`. Lo stato è un'unione in cui `data` esiste solo con `'ok'`:

```ts
type FetchState<T> =
  | { status: 'loading' }
  | { status: 'not-found' }
  | { status: 'error' }
  | { status: 'ok'; data: T }
```

`state.data` senza aver controllato `state.status` è un errore del compilatore. Le voci sono quattro e non due: `NewsDetail` esce con un `return` per ogni stato, e TypeScript scarta una voce dell'unione solo quando è esclusa per intero.

### Lo store

- `RootState` e `AppDispatch` si ricavano dallo store; `useAppSelector` e `useAppDispatch` li portano già con sé (`src/store/hooks.ts`).
- **`PayloadAction<SavedNews>`** non è nelle slide: senza, `action.payload` sarebbe `any` e il controllo sparirebbe proprio nel reducer.
- Una `News` intera passa dove è richiesta una `SavedNews`, perché ha tutti i suoi campi. I campi in più però resterebbero nell'oggetto: `SaveButton` ne copia solo tre prima del `dispatch`.

### Props ed eventi

Un'`interface` sopra ogni componente e il tipo nella firma, senza `React.FC`. Gli eventi sono `React.ChangeEvent<HTMLInputElement>` e `React.FormEvent<HTMLFormElement>`, come nelle slide. I tipi di React 19 segnano `FormEvent` come deprecato e suggeriscono `SubmitEvent`: funziona, ma l'editor può mostrarlo barrato.

## Errori e casi limite

| Caso | Cosa succede |
|---|---|
| Rete assente, errore 4xx o 5xx | «Il servizio delle notizie non risponde», con «Riprova» |
| Id inesistente (404) | «Questa notizia non c'è»: non è un guasto, quindi niente «Riprova» |
| Ricerca vuota | Torna alle ultime notizie |
| Nessun risultato, o pagina oltre l'ultima | Messaggio e pulsante «Ultime notizie» |
| Pagina non valida nell'indirizzo (`abc`, `-3`) | Vale 1 |
| Foto che non si carica | Resta il riquadro |
| Si cambia pagina prima della risposta | `AbortController` annulla la richiesta vecchia |

## Test

`npm test`: 20 test in 3 file, con `fetch` simulata.

- `src/store/favourites-slice.test.ts`: aggiunta, doppione, rimozione.
- `src/api/news.test.ts`: indirizzi e numero di pagina.
- `src/App.test.tsx`: home, ricerca, pagine, dettaglio, 404 dell'API, «Riprova», preferiti, 404 di rotta.

I test passano anche con un errore di tipo, perché Vitest toglie i tipi senza controllarli, come Vite: il controllo è `npm run build`.

## Cosa resta fuori

- **I preferiti salvati nel browser:** stanno in memoria e si perdono ricaricando la pagina, come nell'esercitazione Redux del 14/12.
- **I dati dei lanci:** l'API dà solo l'id; nome e data sono su un altro servizio (Launch Library 2). Il dettaglio mostra quanti sono.
