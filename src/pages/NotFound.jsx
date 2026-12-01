import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <section className="page-main narrow">
      <p className="eyebrow">Erreur 404</p>
      <h1>Page introuvable</h1>
      <Link className="primary-button" to="/">
        Retour à l'accueil
      </Link>
    </section>
  )
}
