import CartContents from '../components/CartContents.jsx'
import { useCart } from '../hooks/useCart.js'
import { formatPrice } from '../utils/format.js'

export default function Cart() {
  const { lines, total, canEditCart, clearCart, checkout } = useCart()

  return (
    <section className="cart-page page-main narrow">
      <p className="eyebrow">Votre sélection</p>
      <h1>Panier</h1>

      <div className="cart-page-items">
        <CartContents />
      </div>

      {canEditCart && (
        <>
          <div className="cart-page-total">
            <span>Total</span>
            <strong>{formatPrice(total)}</strong>
          </div>
          <div className="cart-page-actions">
            <button className="primary-button" type="button" onClick={checkout}>
              Simuler la commande
            </button>
            <button className="ghost-button" type="button" onClick={clearCart} disabled={!lines.length}>
              Vider le panier
            </button>
          </div>
          <p className="drawer-hint">Aucun paiement réel ne sera effectué.</p>
        </>
      )}
    </section>
  )
}
