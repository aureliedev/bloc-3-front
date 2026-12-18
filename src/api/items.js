import { ApiError, apiFetch } from './client.js'

/*
 * Routes des items (via la passerelle) :
 *   GET    /api/items       publique
 *   GET    /api/items/:id   publique (404 si l'item n'existe pas)
 *   POST   /api/items       rôle « vendeur » : crée un item         -> 201 + item
 *   PUT    /api/items/:id   rôle « vendeur » : remplace l'item entier -> 200 + item
 *   DELETE /api/items/:id   rôle « vendeur » : supprime l'item       -> 204
 * POST et PUT attendent l'item complet en JSON : { name, category, label, price, icon, description }.
 * Sans jeton valide : 401 ; sans le rôle vendeur : 403 ; champ manquant ou invalide : 400.
 */

// PostgreSQL renvoie les NUMERIC sous forme de texte : on normalise le prix.
export function normalizeItem(item) {
  return { ...item, price: Number(item.price) }
}

// Champs envoyés à l'API (l'id est dans l'URL, pas dans le corps).
function toPayload({ name, category, label, price, icon, description }) {
  return { name, category, label, price, icon, description }
}

export async function getItems() {
  return (await apiFetch('/api/items')).map(normalizeItem)
}

// Renvoie null si l'item n'existe pas (404).
export async function getItem(id) {
  try {
    return normalizeItem(await apiFetch(`/api/items/${encodeURIComponent(id)}`))
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null
    throw error
  }
}

export async function createItem(token, item) {
  return normalizeItem(await apiFetch('/api/items', { method: 'POST', token, body: toPayload(item) }))
}

// Remplace tous les champs de l'item. Si le prix change, le back publie un événement item.price-changed.
export async function updateItem(token, id, item) {
  return normalizeItem(
    await apiFetch(`/api/items/${encodeURIComponent(id)}`, { method: 'PUT', token, body: toPayload(item) }),
  )
}

export function deleteItem(token, id) {
  return apiFetch(`/api/items/${encodeURIComponent(id)}`, { method: 'DELETE', token })
}
