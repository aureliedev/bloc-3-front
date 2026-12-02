import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'

// Affiche la page seulement si l'utilisateur est connecté, sinon l'envoie vers Keycloak.
export default function ProtectedRoute({ children }) {
  const { configured, isAuthenticated, isLoading, error, login } = useAuth()
  const { pathname } = useLocation()

  useEffect(() => {
    // En cas d'erreur (Keycloak arrêté...), on ne relance pas la redirection en boucle.
    if (configured && !isLoading && !isAuthenticated && !error) login(pathname)
    // login change à chaque rendu : on ne relance la redirection que si l'état change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [configured, isLoading, isAuthenticated, error, pathname])

  if (!configured) {
    return (
      <section className="page-main narrow">
        <p className="eyebrow">Authentification</p>
        <h1>Keycloak n'est pas configuré</h1>
        <p className="muted">Renseignez les variables VITE_KEYCLOAK_... dans le fichier .env.</p>
      </section>
    )
  }

  if (error && !isAuthenticated) {
    return (
      <section className="page-main narrow">
        <p className="eyebrow">Authentification</p>
        <h1>Connexion impossible</h1>
        <p className="notice">{error.message}</p>
        <button className="primary-button" type="button" onClick={() => login(pathname)} disabled={isLoading}>
          Réessayer
        </button>
      </section>
    )
  }

  if (isLoading || !isAuthenticated) {
    return (
      <section className="page-main narrow">
        <p className="eyebrow">Authentification</p>
        <h1>Redirection vers la connexion…</h1>
      </section>
    )
  }

  return children
}
