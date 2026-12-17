import { describe, expect, test } from 'vitest'
import type { SavedNews } from '../types/news'
import favouritesReducer, { addFavourite, removeFavourite } from './favourites-slice'

// Test del reducer dei preferiti
describe('favouritesSlice', () => {
  const saved: SavedNews = { id: 1, title: 'Artemis III lands', news_site: 'NASA' }

  test('aggiunge una notizia ai preferiti', () => {
    expect(favouritesReducer({ list: [] }, addFavourite(saved))).toEqual({ list: [saved] })
  })

  test('non aggiunge due volte la stessa notizia', () => {
    expect(favouritesReducer({ list: [saved] }, addFavourite(saved))).toEqual({ list: [saved] })
  })

  test('toglie una notizia dai preferiti', () => {
    expect(favouritesReducer({ list: [saved] }, removeFavourite(1))).toEqual({ list: [] })
  })
})
