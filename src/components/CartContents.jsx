import { Link } from 'react-router-dom'
import { useCart } from '../hooks/useCart.js'
import CartLine from './CartLine.jsx'

// Contenu du panier, partagé par le panneau latéral et la page Panier.
export default function CartContents({ onNavigate }) {
  const { lines, loading, canEditCart, removeLine, login } = useCart()

  // Visiteur : le panier est réservé aux utilisateurs connectés.
  if (!canEditCart) {
    return (
      <div className="empty-cart">
        <p>Le panier est réservé aux membres connectés.</p>
        <button className="primary-button" type="button" onClick={login}>
          Se connecter
        </button>
      </div>
    )
  }

  if (loading) return <p className="empty-cart">Chargement du panier…</p>

  if (!lines.length) {
    return (
      <p className="empty-cart">
        Votre sélection est vide.{' '}
        <Link to="/catalogue" onClick={onNavigate}>
          Parcourir le catalogue
        </Link>
      </p>
    )
  }

  return lines.map((line) => <CartLine key={line.id} line={line} onRemove={() => removeLine(line.id)} />)
}
