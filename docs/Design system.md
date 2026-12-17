# Design system: Kármán

Le scelte di design: idea, colori, vetro, caratteri, spazi, testi e accessibilità. Le scelte tecniche stanno in [Progettazione.md](Progettazione.md).

## Idea

Il glassmorphism funziona se dietro al vetro c'è qualcosa da vedere. Qui c'è **l'orizzonte della Terra all'alba, visto dall'orbita**: il blu dello spazio, la fascia azzurra dell'atmosfera, il filo arancio del sole. Il fondo sta fermo e le notizie gli scorrono davanti, come dietro l'oblò di una stazione.

L'orizzonte è l'unico elemento vistoso. Il resto è sobrio: un carattere solo, un colore d'accento, nessuna animazione d'ingresso, nessuna stella (dall'orbita, vicino all'orizzonte illuminato, non si vedono).

## Colori

| Token | Valore | Uso |
|---|---|---|
| `--space` | `#0A1C40` | Spazio, fondo della pagina |
| `--ocean` | `#0B2A4F` | Terra sotto l'orizzonte |
| `--air` | `#4FA3DC` | Atmosfera |
| `--dawn` | `#FFC08A` | Alba: filo dell'orizzonte, azione principale, focus |
| `--dawn-ink` | `#2A1608` | Testo sul colore alba |
| `--ink` | `#F4F8FF` | Testo |
| `--ink-muted` | `#CDDBEF` | Testo secondario: fonte, data, etichette |

L'arancio segna una cosa sola per vista: l'azione principale («Cerca», «Leggi su…», «Riprova»).

## Vetro

La classe `.glass` (`src/index.css`) fa ogni lastra:

| Parte | Token | Valore |
|---|---|---|
| Riempimento | `--glass-fill` | blu al 60% |
| Riempimento della testata | `--glass-fill-dense` | blu all'80% |
| Sfocatura | `--glass-blur` | `blur(20px) saturate(150%)` |
| Bordo | `--glass-line` | bianco al 18%, 42% al passaggio del mouse |
| Spessore | `--glass-shadow` | ombra morbida e un filo di luce sul bordo alto |
| Controlli dentro una lastra | `--glass-raised` | bianco al 12%, senza sfocatura |

Regole:

- **Il vetro è scuro, non bianco:** il testo deve leggersi anche quando dietro passa l'atmosfera.
- **Non si annida:** vetro su vetro sporca la sfocatura. Dentro una lastra si usa `--glass-raised`.
- **La testata è più densa** perché resta in alto e le foto le passano dietro: col vetro normale, sopra una foto bianca, il testo scenderebbe a 4,1.
- **Ripiego:** dove `backdrop-filter` non c'è, o il sistema chiede meno trasparenza (`prefers-reduced-transparency`), il vetro diventa un blu pieno.

## Contrasto

Misurato sui pixel nel punto più chiaro del vetro, cioè dove dietro passa il filo dell'alba. Il minimo WCAG AA è 4,5.

| Testo | Su cosa | Contrasto |
|---|---|---|
| `--ink` | vetro, a 1440 px | 6,77 |
| `--ink` | vetro, a 2560 px (caso peggiore: il filo è più spesso) | 6,37 |
| `--ink-muted` | vetro, a 2560 px | 4,83 |
| `--ink` | pulsante di vetro, a 2560 px | 4,73 |
| `--ink` | testata sopra una foto bianca | 7,91 |
| `--dawn-ink` | pulsante principale | 10,82 |

## Caratteri

**B612**, nei pesi 400 e 700: è il carattere che Airbus ha fatto disegnare per gli schermi delle cabine di pilotaggio, quindi nasce per essere letto al volo su un display. È servito dal progetto (`@fontsource/b612`), non da un sito esterno.

| Uso | Dimensione |
|---|---|
| Titolo della home | da 32 a 52 px |
| Titolo del dettaglio | da 26 a 44 px |
| Titolo in apertura | da 22 a 32 px |
| Titolo di una card | 18 px |
| Testo | 16 px, interlinea 1,6 |
| Fonte, data, etichette | 14 px |

## Spazi e forme

- **Spazi:** 4, 8, 16, 24, 48 px (`--space-1` … `--space-5`).
- **Raggi:** 20 px la lastra, 12 px i controlli. La foto sta a 8 px dal bordo della lastra e ha raggio 12 (20 − 8), così i due angoli sono concentrici.
- **Griglia:** quella di Bootstrap; una colonna, due da 768 px, tre da 992 px.

## Viste

```
HOME (da 992 px)                          DETTAGLIO (da 992 px)
┌ Kármán ─────── Notizie  Preferiti ┐     ┌ Kármán ─────── Notizie  Preferiti ┐
Notizie dallo spazio     [cerca][Cerca]   ┌───────────────────────────────────┐
┌───────────────────┬───────────────┐     │ foto 21:9                         │
│ foto              │ titolo grande │     ├───────────────────────┬───────────┤
│                   │ [Salva]       │     │ titolo                │ Autori    │
└───────────────────┴───────────────┘     │ riassunto             │ Pubblicata│
┌─────────┐ ┌─────────┐ ┌─────────┐       │ [Leggi su…] [Salva]   │ Aggiornata│
│ card    │ │ card    │ │ card    │       └───────────────────────┴───────────┘
└─────────┘ └─────────┘ └─────────┘
[Più recenti]    Pagina 1   [Meno recenti]
```

Sul telefono tutto va in una colonna, nello stesso ordine.

## Testi

- Un pulsante dice cosa succede: «Salva», «Togli dai preferiti», «Leggi su NASA», «Riprova».
- Un messaggio dice cosa manca e cosa fare: «Nessun preferito. Premi «Salva» su una notizia per ritrovarla qui».
- La ricerca avvisa che gli articoli sono in inglese.

## Movimento

Solo in risposta a chi usa la pagina: il bordo di una card si schiarisce in 150 ms. Con `prefers-reduced-motion` anche questo è immediato.

## Accessibilità

- Un solo `h1` per vista, titoli in ordine; `lang="en"` su titoli e riassunti, così lo screen reader li legge in inglese.
- Focus: contorno di 3 px nel colore alba, su link, pulsanti e campo.
- La card è cliccabile per intero ma ha un link solo, il titolo; «Salva» resta un pulsante a parte.
- I pulsanti ripetuti nell'elenco portano il titolo della notizia, nascosto: «Salva: Terra's Parting Shot».
- Caricamento con `role="status"`, errore con `role="alert"`.
- Pulsanti alti almeno 44 px.
