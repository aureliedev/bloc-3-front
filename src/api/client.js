const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')

// L'API a répondu avec une erreur (401, 404, 500...).
export class ApiError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

/**
 * Appel générique à l'API.
 * @param {string} path   ex. '/api/items'
 * @param {object} options { method, body, token }
 *   token : jeton Keycloak, envoyé dans l'en-tête Authorization pour les routes protégées.
 */
export async function apiFetch(path, { method = 'GET', body, token } = {}) {
  let response
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        ...(body !== undefined && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(4000),
    })
  } catch (error) {
    // L'API ne répond pas du tout (serveur arrêté, mauvaise URL...).
    // Le navigateur affiche déjà le détail technique dans la console.
    throw new Error('API injoignable', { cause: error })
  }

  if (!response.ok) {
    const payload = await response.json().catch(() => ({}))
    throw new ApiError(response.status, payload.error || `Erreur API (${response.status})`)
  }

  // 204 No Content (ex. après un DELETE)
  if (response.status === 204) return null
  return response.json()
}
