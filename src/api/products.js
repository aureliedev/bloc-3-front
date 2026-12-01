import { fallbackProducts } from '../data/products.js'

const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')

// PostgreSQL renvoie les NUMERIC sous forme de texte : on normalise le prix.
function normalize(product) {
  return { ...product, price: Number(product.price) }
}

/**
 * Récupère les produits depuis l'API (GET /api/products).
 * Si l'API est indisponible, renvoie les données de secours locales.
 */
export async function getProducts() {
  try {
    const response = await fetch(`${API_URL}/api/products`, {
      signal: AbortSignal.timeout(4000),
    })
    if (!response.ok) throw new Error(`API indisponible (${response.status})`)
    const data = await response.json()
    return { products: data.map(normalize), fromApi: true }
  } catch (error) {
    console.warn('Produits de secours utilisés :', error.message)
    return { products: fallbackProducts, fromApi: false }
  }
}
