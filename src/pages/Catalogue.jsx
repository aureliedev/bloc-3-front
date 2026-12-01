import ProductCard from '../components/ProductCard.jsx'
import { useProducts } from '../hooks/useProducts.js'

export default function Catalogue() {
  const { products } = useProducts()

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
    </section>
  )
}
