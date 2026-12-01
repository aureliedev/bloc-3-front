import { Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'

// La connexion se fait sur la page sécurisée d'Auth0 (email/mot de passe, Google...).
export default function Login() {
  const { configured, isAuthenticated, isLoading, error, login, signup } = useAuth()

  if (isAuthenticated) return <Navigate to="/panier" replace />

  return (
    <section className="auth-page page-main narrow">
      <p className="eyebrow">Espace membre</p>
      <h1>Connexion</h1>
      <p className="muted">
        Connectez-vous pour passer commande et retrouver votre profil. L'authentification est gérée par Auth0.
      </p>

      {!configured && (
        <p className="notice">
          Auth0 n'est pas encore configuré : renseignez VITE_AUTH0_DOMAIN et VITE_AUTH0_CLIENT_ID dans le fichier
          .env, puis relancez <code>npm run dev</code>.
        </p>
      )}
      {error && <p className="notice">Erreur de connexion : {error.message}</p>}

      <div className="auth-actions">
        <button className="primary-button" type="button" onClick={() => login()} disabled={!configured || isLoading}>
          Se connecter
        </button>
        <button className="ghost-button" type="button" onClick={() => signup()} disabled={!configured || isLoading}>
          Créer un compte
        </button>
      </div>
    </section>
  )
}
