import { WebStorageStateStore } from 'oidc-client-ts'
import { AuthProvider } from 'react-oidc-context'
import { useNavigate } from 'react-router-dom'
import { authConfig, isAuthConfigured } from './config.js'
import SessionKeeper from './SessionKeeper.jsx'

// Branche Keycloak sur React Router : après la connexion, on revient sur la page demandée.
export default function AuthProviderWithNavigate({ children }) {
  const navigate = useNavigate()

  // Sans configuration, le site fonctionne en mode déconnecté (voir hooks/useAuth.js).
  if (!isAuthConfigured) return children

  return (
    <AuthProvider
      authority={authConfig.authority}
      client_id={authConfig.clientId}
      redirect_uri={`${window.location.origin}/`}
      post_logout_redirect_uri={`${window.location.origin}/`}
      scope="openid profile email"
      // La session survit au rechargement de la page.
      userStore={new WebStorageStateStore({ store: window.localStorage })}
      // Cette navigation retire aussi de l'adresse les paramètres ajoutés par Keycloak (code, state).
      onSigninCallback={(user) => navigate(user?.state?.returnTo || '/panier', { replace: true })}
    >
      <SessionKeeper />
      {children}
    </AuthProvider>
  )
}
