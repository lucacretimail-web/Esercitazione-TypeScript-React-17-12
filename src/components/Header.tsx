import { Link, NavLink } from 'react-router'
import { useAppSelector } from '../store/hooks'
import './Header.css'

// Header: il nome dell'app, che porta alla home, e il menu col numero dei preferiti
export default function Header() {
  const favouritesCount = useAppSelector((state) => state.favourites.list.length)

  return (
    <header className="site-header glass">
      <Link className="site-header__brand" to="/">
        Kármán
      </Link>
      <nav className="site-header__nav" aria-label="Menu principale">
        <NavLink className="nav-link" to="/" end>
          Notizie
        </NavLink>
        <NavLink className="nav-link" to="/preferiti">
          Preferiti ({favouritesCount})
        </NavLink>
      </nav>
    </header>
  )
}
