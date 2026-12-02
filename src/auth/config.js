// Configuration Keycloak lue depuis le fichier .env
const url = (import.meta.env.VITE_KEYCLOAK_URL || '').replace(/\/$/, '')
const realm = import.meta.env.VITE_KEYCLOAK_REALM || ''
const clientId = import.meta.env.VITE_KEYCLOAK_CLIENT_ID || ''

// Vrai seulement si les trois variables sont renseignées.
export const isAuthConfigured = Boolean(url && realm && clientId)

export const authConfig = {
  authority: `${url}/realms/${realm}`,
  clientId,
}
