import { Link } from 'react-router-dom'
import { useCart } from '../hooks/useCart.js'
import { formatPrice } from '../utils/format.js'

export default function ProductCard({ product, index = 0 }) {
  const { addItem } = useCart()

  return (
    <article className="product-card" style={{ animationDelay: `${index * 45}ms` }}>
      <Link to={`/produit/${product.id}`} className="product-visual" aria-label={`Voir ${product.name}`}>
        <span className="product-icon" aria-hidden="true">
          {product.icon}
        </span>
      </Link>
      <div className="product-meta">
        <p className="product-category">{product.label}</p>
        <h3 className="product-name">
          <Link to={`/produit/${product.id}`}>{product.name}</Link>
        </h3>
        <div className="product-bottom">
          <span className="product-price">{formatPrice(product.price)}</span>
          <button
            className="add-button"
            type="button"
            onClick={() => addItem(product)}
            aria-label={`Ajouter ${product.name} au panier`}
          >
            +
          </button>
        </div>
      </div>
    </article>
  )
}
