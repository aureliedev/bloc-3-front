import { Auth0Provider } from '@auth0/auth0-react'
import { useNavigate } from 'react-router-dom'
import { auth0Config, isAuthConfigured } from './config.js'

// Branche Auth0 sur React Router : après la connexion, Auth0 renvoie vers la page d'origine.
export default function Auth0ProviderWithNavigate({ children }) {
  const navigate = useNavigate()

  // Sans configuration, le site fonctionne en mode déconnecté (voir hooks/useAuth.js).
  if (!isAuthConfigured) return children

  return (
    <Auth0Provider
      domain={auth0Config.domain}
      clientId={auth0Config.clientId}
      authorizationParams={{
        redirect_uri: window.location.origin,
        ...(auth0Config.audience && { audience: auth0Config.audience }),
      }}
      // La session survit au rechargement de la page.
      cacheLocation="localstorage"
      useRefreshTokens
      onRedirectCallback={(appState) => navigate(appState?.returnTo || '/panier', { replace: true })}
    >
      {children}
    </Auth0Provider>
  )
}
