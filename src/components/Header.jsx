import { Link, NavLink } from 'react-router-dom'
import { useCart } from '../hooks/useCart.js'

export default function Header() {
  const { count, openDrawer } = useCart()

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
        <NavLink to="/connexion">Connexion</NavLink>
      </nav>
      <button className="cart-button" type="button" onClick={openDrawer} aria-label="Ouvrir le panier">
        Panier <span className="cart-count">{count}</span>
      </button>
    </header>
  )
}
