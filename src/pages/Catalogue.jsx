import { Link } from 'react-router-dom'
import ProductCard from '../components/ProductCard.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { useItems } from '../hooks/useItems.js'
import { canCreateItem } from '../utils/permissions.js'

export default function Catalogue() {
  const { items: products, error, loading } = useItems()
  const auth = useAuth()

  return (
    <section className="catalogue-section page-main">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Tous les objets</p>
          <h1>Le catalogue</h1>
        </div>
        {canCreateItem(auth) ? (
          <Link className="primary-button" to="/vendeur/items/nouveau">
            Ajouter un item
          </Link>
        ) : (
          <p className="catalogue-note">Des pièces choisies avec curiosité.</p>
        )}
      </div>
      <div className="product-grid">
        {products.map((product, index) => (
          <ProductCard key={product.id} product={product} index={index} />
        ))}
      </div>
      {loading && <p className="empty-state">Chargement des items…</p>}
      {error && <p className="empty-state">Catalogue indisponible pour le moment : {error.message}.</p>}
    </section>
  )
}
