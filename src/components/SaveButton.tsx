import { Button } from 'react-bootstrap'
import { addFavourite, removeFavourite } from '../store/favourites-slice'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import type { SavedNews } from '../types/news'

interface SaveButtonProps {
  news: SavedNews
}

// SaveButton: mette o toglie una notizia dai preferiti; il titolo nascosto dice agli screen reader quale
export default function SaveButton({ news }: SaveButtonProps) {
  const dispatch = useAppDispatch()
  const isSaved = useAppSelector((state) => state.favourites.list.some((saved) => saved.id === news.id))

  // Una News intera passa dove serve una SavedNews, ma i tipi non tolgono i campi in più: nello store vanno solo questi tre
  function handleClick() {
    const { id, title, news_site } = news
    dispatch(isSaved ? removeFavourite(id) : addFavourite({ id, title, news_site }))
  }

  return (
    <Button variant="glass" onClick={handleClick}>
      {isSaved ? 'Togli dai preferiti' : 'Salva'}
      <span className="visually-hidden">
        : <span lang="en">{news.title}</span>
      </span>
    </Button>
  )
}
