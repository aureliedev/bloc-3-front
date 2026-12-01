import { fallbackProducts } from '../data/products.js'
import { ApiError, apiFetch } from './client.js'

// PostgreSQL renvoie les NUMERIC sous forme de texte : on normalise le prix.
export function normalizeItem(item) {
  return { ...item, price: Number(item.price) }
}

/**
 * GET /api/items — liste des items du magasin (route publique).
 * Si l'API est indisponible, renvoie les données de démonstration.
 */
export async function getItems() {
  try {
    const data = await apiFetch('/api/items')
    return { items: data.map(normalizeItem), fromApi: true }
  } catch (error) {
    console.warn('Items de démonstration utilisés :', error.message)
    return { items: fallbackProducts, fromApi: false }
  }
}

/**
 * GET /api/items/:id — détail d'un item (route publique).
 * Renvoie null si l'item n'existe pas (404).
 */
export async function getItem(id) {
  try {
    return { item: normalizeItem(await apiFetch(`/api/items/${encodeURIComponent(id)}`)), fromApi: true }
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return { item: null, fromApi: true }
    console.warn('Item de démonstration utilisé :', error.message)
    return { item: fallbackProducts.find((item) => String(item.id) === String(id)) || null, fromApi: false }
  }
}
