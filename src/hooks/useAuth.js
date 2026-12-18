import { useContext } from 'react'
import { AuthContext } from 'react-oidc-context'
import { isAuthConfigured } from '../auth/config.js'

const notConfigured = () => {
  console.warn('Keycloak non configuré : renseignez les variables VITE_KEYCLOAK_... dans .env')
  return Promise.resolve()
}

// Un renouvellement de session refusé n'est pas une erreur à afficher : l'utilisateur est juste déconnecté.
const SILENT_SOURCES = ['signinSilent', 'renewSilent']

// Rôles du realm Keycloak (claim realm_access.roles du jeton d'accès). Le jeton n'est pas vérifié ici :
// ces rôles servent seulement à adapter l'affichage, l'API vérifie elle-même la signature et le rôle.
function readRealmRoles(accessToken) {
  try {
    const payload = accessToken.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const bytes = Uint8Array.from(atob(payload), (char) => char.charCodeAt(0))
    const roles = JSON.parse(new TextDecoder().decode(bytes)).realm_access?.roles
    return Array.isArray(roles) ? roles : []
  } catch {
    return []
  }
}

// Accès à l'authentification. Si Keycloak n'est pas configuré, le site reste utilisable en mode déconnecté.
export function useAuth() {
  const oidc = useContext(AuthContext)

  if (!isAuthConfigured) {
    return {
      configured: false,
      isAuthenticated: false,
      isLoading: false,
      user: undefined,
      roles: [],
      isSeller: false,
      isAdmin: false,
      login: notConfigured,
      signup: notConfigured,
      logout: notConfigured,
      getToken: () => Promise.resolve(undefined),
    }
  }

  const expired = Boolean(oidc.user?.expired)
  const isAuthenticated = Boolean(oidc.user) && !expired
  const roles = isAuthenticated ? readRealmRoles(oidc.user.access_token) : []

  return {
    configured: true,
    isAuthenticated,
    // Jeton expiré : en cours de renouvellement (voir auth/SessionKeeper.jsx).
    isLoading: oidc.isLoading || expired,
    // Informations de l'utilisateur : sub, name, given_name, email...
    user: oidc.user?.profile,
    roles,
    // Rôle « vendeur » : crée des items, et modifie ou supprime seulement les siens.
    // Rôle « admin » : crée, modifie et supprime tous les items. Les autres comptes ont le rôle par défaut « acheteur ».
    // Les règles d'accès à chaque item sont dans utils/permissions.js.
    isSeller: roles.includes('vendeur'),
    isAdmin: roles.includes('admin'),
    error: SILENT_SOURCES.includes(oidc.error?.source) ? undefined : oidc.error,
    // returnTo : page où revenir après la connexion (accueil par défaut).
    login: (returnTo = '/') => oidc.signinRedirect({ state: { returnTo } }),
    // prompt=create : ouvre directement le formulaire d'inscription de Keycloak.
    signup: (returnTo = '/') => oidc.signinRedirect({ state: { returnTo }, prompt: 'create' }),
    logout: () => oidc.signoutRedirect(),
    // Jeton d'accès à envoyer à l'API (en-tête Authorization: Bearer ...).
    getToken: async () => {
      if (oidc.user && !oidc.user.expired) return oidc.user.access_token
      return (await oidc.signinSilent())?.access_token
    },
  }
}
