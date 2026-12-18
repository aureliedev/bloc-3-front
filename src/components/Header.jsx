import { Link, NavLink, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'
import { canCreateItem } from '../utils/permissions.js'

export default function Header() {
  const auth = useAuth()
  const { isAuthenticated, user, logout } = auth
  const location = useLocation()
  // Page actuelle, transmise à la page Connexion : on y revient après la connexion (voir pages/Login.jsx).
  // Depuis la page Connexion elle-même, on garde la page d'origine déjà connue.
  const loginFrom = location.pathname === '/connexion' ? location.state?.from : location.pathname + location.search

  return (
    <header className="site-header">
      <Link className="brand" to="/" aria-label="Collector.shop, accueil">
        <span className="brand-mark">C/</span>
        <span>
          collector<span className="brand-dot">.</span>shop
        </span>
      </Link>
      <nav className="main-nav" aria-label="Navigation principale">
        <NavLink to="/" end>
          Accueil
        </NavLink>
        <NavLink to="/catalogue">Catalogue</NavLink>
        <NavLink to="/concept">Le concept</NavLink>
        {canCreateItem(auth) && <NavLink to="/vendeur/items/nouveau">Nouvel item</NavLink>}
        {isAuthenticated ? (
          <>
            <NavLink to="/profil" className="nav-user">
              {user?.picture && <img src={user.picture} alt="" referrerPolicy="no-referrer" />}
              {user?.given_name || user?.preferred_username || 'Mon compte'}
            </NavLink>
            <button className="nav-logout" type="button" onClick={logout}>
              Se déconnecter
            </button>
          </>
        ) : (
          <NavLink to="/connexion" state={{ from: loginFrom }}>
            Connexion
          </NavLink>
        )}
      </nav>
    </header>
  )
}
