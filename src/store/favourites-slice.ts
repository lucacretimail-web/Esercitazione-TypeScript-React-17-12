import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import type { SavedNews } from '../types/news'

// Stato iniziale col suo tipo: un array vuoto da solo non dice che cosa conterrà
interface FavouritesState {
  list: SavedNews[]
}
const initialState: FavouritesState = { list: [] }

// Slice dei preferiti; PayloadAction<T> dà il tipo al payload, che altrimenti sarebbe any
const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    addFavourite: (state, action: PayloadAction<SavedNews>) => {
      if (!state.list.some((saved) => saved.id === action.payload.id)) {
        state.list.push(action.payload)
      }
    },
    removeFavourite: (state, action: PayloadAction<number>) => {
      state.list = state.list.filter((saved) => saved.id !== action.payload)
    },
  },
})

export const { addFavourite, removeFavourite } = favouritesSlice.actions
export default favouritesSlice.reducer
