import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../hooks/useCart.js'
import { formatPrice } from '../utils/format.js'
import CartLine from './CartLine.jsx'

// Panneau latéral du panier, ouvert depuis le bouton de l'en-tête.
export default function CartDrawer() {
  const { items, total, removeItem, checkout, drawerOpen, closeDrawer } = useCart()

  // Fermeture avec la touche Échap.
  useEffect(() => {
    if (!drawerOpen) return
    const onKey = (event) => event.key === 'Escape' && closeDrawer()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [drawerOpen, closeDrawer])

  return (
    <>
      <aside
        className={`cart-drawer${drawerOpen ? ' open' : ''}`}
        aria-labelledby="cart-title"
        aria-hidden={!drawerOpen}
        inert={!drawerOpen}
      >
        <div className="drawer-header">
          <div>
            <p className="eyebrow">Votre sélection</p>
            <h2 id="cart-title">Panier</h2>
          </div>
          <button className="icon-button" type="button" onClick={closeDrawer} aria-label="Fermer le panier">
            ✕
          </button>
        </div>

        <div className="cart-items">
          {items.length ? (
            items.map((item, index) => (
              <CartLine key={`${item.id}-${index}`} item={item} onRemove={() => removeItem(index)} />
            ))
          ) : (
            <p className="empty-cart">
              Votre sélection est vide.
              <br />
              Ajoutez une trouvaille pour la voir apparaître ici.
            </p>
          )}
        </div>

        <div className="cart-footer">
          <div className="total-row">
            <span>Total</span>
            <strong>{formatPrice(total)}</strong>
          </div>
          <button className="primary-button full-width" type="button" onClick={checkout}>
            Simuler la commande
          </button>
          <Link className="secondary-link" to="/panier" onClick={closeDrawer}>
            Voir le panier complet
          </Link>
          <p className="drawer-hint">Aucun paiement réel ne sera effectué.</p>
        </div>
      </aside>
      {drawerOpen && <div className="overlay" onClick={closeDrawer} />}
    </>
  )
}
