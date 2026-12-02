import { useContext } from 'react'
import { AuthContext } from 'react-oidc-context'
import { isAuthConfigured } from '../auth/config.js'

const notConfigured = () => {
  console.warn('Keycloak non configuré : renseignez les variables VITE_KEYCLOAK_... dans .env')
  return Promise.resolve()
}

// Un renouvellement de session refusé n'est pas une erreur à afficher : l'utilisateur est juste déconnecté.
const SILENT_SOURCES = ['signinSilent', 'renewSilent']

// Accès à l'authentification. Si Keycloak n'est pas configuré, le site reste utilisable en mode déconnecté.
export function useAuth() {
  const oidc = useContext(AuthContext)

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

  const expired = Boolean(oidc.user?.expired)

  return {
    configured: true,
    isAuthenticated: Boolean(oidc.user) && !expired,
    // Jeton expiré : en cours de renouvellement (voir auth/SessionKeeper.jsx).
    isLoading: oidc.isLoading || expired,
    // Informations de l'utilisateur : sub, name, given_name, email...
    user: oidc.user?.profile,
    error: SILENT_SOURCES.includes(oidc.error?.source) ? undefined : oidc.error,
    // returnTo : page où revenir après la connexion.
    login: (returnTo = '/panier') => oidc.signinRedirect({ state: { returnTo } }),
    // prompt=create : ouvre directement le formulaire d'inscription de Keycloak.
    signup: (returnTo = '/panier') => oidc.signinRedirect({ state: { returnTo }, prompt: 'create' }),
    logout: () => oidc.signoutRedirect(),
    // Jeton d'accès à envoyer à l'API (en-tête Authorization: Bearer ...).
    getToken: async () => {
      if (oidc.user && !oidc.user.expired) return oidc.user.access_token
      return (await oidc.signinSilent())?.access_token
    },
  }
}
