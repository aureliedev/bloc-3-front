import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'
import ProtectedRoute from './ProtectedRoute.jsx'

// Page réservée au rôle Keycloak « vendeur ». Ce n'est qu'un confort d'affichage :
// c'est l'API qui refuse réellement l'action (403) aux autres utilisateurs.
export default function SellerRoute({ children }) {
  return (
    <ProtectedRoute>
      <SellerOnly>{children}</SellerOnly>
    </ProtectedRoute>
  )
}

function SellerOnly({ children }) {
  const { isSeller } = useAuth()

  if (!isSeller) {
    return (
      <section className="page-main narrow">
        <p className="eyebrow">Espace vendeur</p>
        <h1>Accès réservé aux vendeurs</h1>
        <p className="muted">Votre compte n'a pas le rôle vendeur nécessaire pour cette page.</p>
        <Link className="primary-button" to="/catalogue">
          Retour au catalogue
        </Link>
      </section>
    )
  }

  return children
}
