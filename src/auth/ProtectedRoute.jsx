import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'

// Affiche la page seulement si l'utilisateur est connecté, sinon l'envoie vers Auth0.
export default function ProtectedRoute({ children }) {
  const { configured, isAuthenticated, isLoading, login } = useAuth()
  const { pathname } = useLocation()

  useEffect(() => {
    if (configured && !isLoading && !isAuthenticated) login(pathname)
    // login change à chaque rendu : on ne relance la redirection que si l'état change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [configured, isLoading, isAuthenticated, pathname])

  if (!configured) {
    return (
      <section className="page-main narrow">
        <p className="eyebrow">Authentification</p>
        <h1>Auth0 n'est pas configuré</h1>
        <p className="muted">Renseignez VITE_AUTH0_DOMAIN et VITE_AUTH0_CLIENT_ID dans le fichier .env.</p>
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
