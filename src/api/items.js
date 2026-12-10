import { ApiError, apiFetch } from './client.js'

// PostgreSQL renvoie les NUMERIC sous forme de texte : on normalise le prix.
export function normalizeItem(item) {
  return { ...item, price: Number(item.price) }
}

// GET /api/items — liste des items du magasin (route publique).
export async function getItems() {
  return (await apiFetch('/api/items')).map(normalizeItem)
}

// GET /api/items/:id — détail d'un item (route publique). Renvoie null si l'item n'existe pas (404).
export async function getItem(id) {
  try {
    return normalizeItem(await apiFetch(`/api/items/${encodeURIComponent(id)}`))
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null
    throw error
  }
}
