import ProductCard from '../components/ProductCard.jsx'
import { useItems } from '../hooks/useItems.js'

export default function Catalogue() {
  const { items: products, error, loading } = useItems()

  return (
    <section className="catalogue-section page-main">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Tous les objets</p>
          <h1>Le catalogue</h1>
        </div>
        <p className="catalogue-note">Des pièces choisies avec curiosité.</p>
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
