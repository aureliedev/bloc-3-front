import { Link } from 'react-router-dom'
import CartLine from '../components/CartLine.jsx'
import { useCart } from '../hooks/useCart.js'
import { formatPrice } from '../utils/format.js'

export default function Cart() {
  const { items, total, removeItem, clearCart, checkout } = useCart()

  return (
    <section className="cart-page page-main narrow">
      <p className="eyebrow">Votre sélection</p>
      <h1>Panier</h1>

      {items.length ? (
        <div className="cart-page-items">
          {items.map((item, index) => (
            <CartLine key={`${item.id}-${index}`} item={item} onRemove={() => removeItem(index)} />
          ))}
        </div>
      ) : (
        <p className="empty-cart">
          Votre panier est vide. <Link to="/catalogue">Parcourir le catalogue</Link>
        </p>
      )}

      <div className="cart-page-total">
        <span>Total</span>
        <strong>{formatPrice(total)}</strong>
      </div>
      <div className="cart-page-actions">
        <button className="primary-button" type="button" onClick={checkout}>
          Simuler la commande
        </button>
        <button className="ghost-button" type="button" onClick={clearCart} disabled={!items.length}>
          Vider le panier
        </button>
      </div>
      <p className="drawer-hint">Aucun paiement réel ne sera effectué.</p>
    </section>
  )
}
