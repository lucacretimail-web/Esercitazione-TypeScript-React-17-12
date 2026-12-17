import { Container } from 'react-bootstrap'
import { Route, Routes } from 'react-router'
import Header from './components/Header'
import Favourites from './pages/Favourites'
import Home from './pages/Home'
import NewsDetail from './pages/NewsDetail'
import NotFound from './pages/NotFound'

// App: la testata comune e, sotto, la vista della rotta
export default function App() {
  return (
    <Container className="app">
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/notizie/:newsId" element={<NewsDetail />} />
          <Route path="/preferiti" element={<Favourites />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </Container>
  )
}
