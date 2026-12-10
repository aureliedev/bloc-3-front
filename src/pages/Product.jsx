import { Link, useParams } from 'react-router-dom'
import { useCart } from '../hooks/useCart.js'
import { useItem } from '../hooks/useItems.js'
import { formatPrice } from '../utils/format.js'

// Détail d'un item : GET /api/items/:id
export default function Product() {
  const { id } = useParams()
  const { item, error, loading } = useItem(id)
  const { addItem, canEditCart } = useCart()

  if (!item) {
    return (
      <section className="page-main narrow">
        <p className="eyebrow">Détail</p>
        <h1>{loading ? 'Chargement…' : error ? 'Item indisponible' : 'Item introuvable'}</h1>
        {error && <p className="muted">{error.message}</p>}
        {!loading && (
          <Link className="primary-button" to="/catalogue">
            Retour au catalogue
          </Link>
        )}
      </section>
    )
  }

  return (
    <section className="detail-page page-main">
      <div className="detail-visual">
        <span className="product-icon" aria-hidden="true">
          {item.icon}
        </span>
      </div>
      <div className="detail-copy">
        <p className="eyebrow">{item.label}</p>
        <h1>{item.name}</h1>
        <p className="detail-description">{item.description}</p>
        <strong className="detail-price">{formatPrice(item.price)}</strong>
        <div className="detail-actions">
          <button className="primary-button" type="button" onClick={() => addItem(item)}>
            {canEditCart ? 'Ajouter au panier' : 'Se connecter pour ajouter au panier'}
          </button>
          <Link className="secondary-link" to="/catalogue">
            ← Retour au catalogue
          </Link>
        </div>
      </div>
    </section>
  )
}
