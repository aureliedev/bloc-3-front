import { useAuth0 } from '@auth0/auth0-react'
import { isAuthConfigured } from '../auth/config.js'

const notConfigured = () => {
  console.warn('Auth0 non configuré : renseignez VITE_AUTH0_DOMAIN et VITE_AUTH0_CLIENT_ID dans .env')
  return Promise.resolve()
}

// Accès à l'authentification. Si Auth0 n'est pas configuré, le site reste utilisable en mode déconnecté.
export function useAuth() {
  const auth0 = useAuth0()

  if (!isAuthConfigured) {
    return {
      configured: false,
      isAuthenticated: false,
      isLoading: false,
      user: undefined,
      login: notConfigured,
      signup: notConfigured,
      logout: notConfigured,
      getToken: () => Promise.resolve(undefined),
    }
  }

  return {
    configured: true,
    isAuthenticated: auth0.isAuthenticated,
    isLoading: auth0.isLoading,
    user: auth0.user,
    error: auth0.error,
    // returnTo : page où revenir après la connexion.
    login: (returnTo = '/panier') => auth0.loginWithRedirect({ appState: { returnTo } }),
    signup: (returnTo = '/panier') =>
      auth0.loginWithRedirect({ appState: { returnTo }, authorizationParams: { screen_hint: 'signup' } }),
    logout: () => auth0.logout({ logoutParams: { returnTo: window.location.origin } }),
    // Jeton d'accès à envoyer à l'API (en-tête Authorization: Bearer ...).
    getToken: () => auth0.getAccessTokenSilently(),
  }
}
