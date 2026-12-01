import { Link, useParams } from 'react-router-dom'
import { useCart } from '../hooks/useCart.js'
import { useProducts } from '../hooks/useProducts.js'
import { formatPrice } from '../utils/format.js'

export default function Product() {
  const { id } = useParams()
  const { products, loading } = useProducts()
  const { addItem } = useCart()
  const product = products.find((item) => String(item.id) === id)

  if (!product) {
    return (
      <section className="page-main narrow">
        <p className="eyebrow">Détail</p>
        <h1>{loading ? 'Chargement…' : 'Produit introuvable'}</h1>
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
          {product.icon}
        </span>
      </div>
      <div className="detail-copy">
        <p className="eyebrow">{product.label}</p>
        <h1>{product.name}</h1>
        <p className="detail-description">{product.description}</p>
        <strong className="detail-price">{formatPrice(product.price)}</strong>
        <div className="detail-actions">
          <button className="primary-button" type="button" onClick={() => addItem(product)}>
            Ajouter au panier
          </button>
          <Link className="secondary-link" to="/catalogue">
            ← Retour au catalogue
          </Link>
        </div>
      </div>
    </section>
  )
}
