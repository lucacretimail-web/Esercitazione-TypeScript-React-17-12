import { describe, expect, test } from 'vitest'
import { getArticlesUrl, getArticleUrl, parsePage } from './news'

// Test degli indirizzi dell'API e del numero di pagina
describe('api/news', () => {
  test('la pagina diventa un offset e la ricerca vuota resta fuori', () => {
    expect(getArticlesUrl('', 1)).toBe('https://api.spaceflightnewsapi.net/v4/articles/?limit=13&offset=0')
    expect(getArticlesUrl('moon & mars', 3)).toContain('offset=26&search=moon+%26+mars')
  })

  test('l’id della rotta non può cambiare l’indirizzo', () => {
    expect(getArticleUrl('../blogs')).toBe('https://api.spaceflightnewsapi.net/v4/articles/..%2Fblogs/')
  })

  test.each([
    [null, 1],
    ['4', 4],
    ['2.7', 2],
    ['-3', 1],
    ['abc', 1],
    ['99999', 770],
  ])('la pagina «%s» diventa %i', (param, expected) => {
    expect(parsePage(param)).toBe(expected)
  })
})
