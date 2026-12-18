import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import ProductCard from '../components/ProductCard.jsx'
import { categories } from '../data/categories.js'
import { useItems } from '../hooks/useItems.js'

export default function Home() {
  const { items: products, error, loading } = useItems()
  const [category, setCategory] = useState('all')
  const [search, setSearch] = useState('')

  // La recherche et le filtre de catégorie sont appliqués ensemble.
  const visible = useMemo(() => {
    const term = search.trim().toLowerCase()
    return products.filter((product) => {
      const matchesCategory = category === 'all' || product.category === category
      const matchesSearch = `${product.name} ${product.label}`.toLowerCase().includes(term)
      return matchesCategory && matchesSearch
    })
  }, [products, category, search])

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow">Sélection 12 / 2026</p>
          <h1 id="hero-title">
            Les objets qui
            <br />
            <em>racontent</em> quelque chose.
          </h1>
          <p className="hero-text">
            Une collection courte de pièces choisies pour les passionnés, les curieux et les beaux bureaux.
          </p>
          <a className="primary-button" href="#catalogue">
            Explorer la sélection <span aria-hidden="true">↓</span>
          </a>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="sun" />
          <div className="camera-shape">
            <span className="camera-flash" />
            <span className="camera-lens">
              <i />
            </span>
          </div>
          <span className="art-note">
            Pièce
            <br />
            unique
          </span>
        </div>
      </section>

      <section className="catalogue-section" id="catalogue" aria-labelledby="catalogue-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Le catalogue</p>
            <h2 id="catalogue-title">Trouvailles du moment</h2>
          </div>
          <p className="catalogue-note">Objets vérifiés, histoires authentiques.</p>
        </div>

        <div className="catalogue-toolbar">
          <label className="search-box">
            <span aria-hidden="true">⌕</span>
            <input
              type="search"
              placeholder="Rechercher un objet..."
              aria-label="Rechercher un objet"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
          <div className="filters" role="group" aria-label="Filtrer par catégorie">
            {categories.map((item) => (
              <button
                key={item.value}
                type="button"
                className={`filter${category === item.value ? ' active' : ''}`}
                aria-pressed={category === item.value}
                onClick={() => setCategory(item.value)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="product-grid">
          {visible.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </div>
        {loading && <p className="empty-state">Chargement des items…</p>}
        {error && <p className="empty-state">Catalogue indisponible pour le moment : {error.message}.</p>}
        {!loading && !error && visible.length === 0 && (
          <p className="empty-state">Aucune trouvaille ne correspond à votre recherche.</p>
        )}
      </section>

      <section className="about-section" aria-labelledby="about-title">
        <p className="eyebrow">Notre approche</p>
        <h2 id="about-title">
          Petit catalogue.
          <br />
          <em>Grande curiosité.</em>
        </h2>
        <p>
          Collector.shop met en avant des objets qui méritent une seconde histoire. Les vendeurs
          ajoutent et mettent à jour leurs pièces directement depuis le site.
        </p>
        <Link className="secondary-link" to="/concept">
          En savoir plus →
        </Link>
      </section>
    </>
  )
}
