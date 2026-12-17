import { configureStore } from '@reduxjs/toolkit'
import favouritesReducer from './favourites-slice'

// Store: una fetta sola, i preferiti
export const store = configureStore({
  reducer: {
    favourites: favouritesReducer,
  },
})

// Tipi ricavati dallo store: se si aggiunge una fetta si aggiornano da soli
export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
