// Configuration Auth0 lue depuis le fichier .env
export const auth0Config = {
  domain: import.meta.env.VITE_AUTH0_DOMAIN || '',
  clientId: import.meta.env.VITE_AUTH0_CLIENT_ID || '',
  audience: import.meta.env.VITE_AUTH0_AUDIENCE || '',
}

// Vrai seulement si le domaine et le Client ID ont été renseignés (pas les valeurs d'exemple).
export const isAuthConfigured =
  Boolean(auth0Config.domain && auth0Config.clientId) &&
  !auth0Config.domain.startsWith('votre-') &&
  !auth0Config.clientId.startsWith('votre-')
