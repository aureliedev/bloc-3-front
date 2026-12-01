import { Link } from 'react-router-dom'

export default function About() {
  return (
    <section className="about-page page-main narrow">
      <p className="eyebrow">Notre approche</p>
      <h1>
        Petit catalogue.
        <br />
        <em>Grande curiosité.</em>
      </h1>
      <p>
        Collector.shop met en avant des objets qui méritent une seconde histoire. Le site propose une navigation
        multi-pages, un catalogue chargé depuis l'API (avec des données de secours si elle est indisponible), une
        recherche, des filtres par catégorie et un panier conservé dans le navigateur.
      </p>
      <Link className="primary-button" to="/catalogue">
        Voir le catalogue
      </Link>
    </section>
  )
}
