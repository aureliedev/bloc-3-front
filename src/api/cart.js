import { apiFetch } from './client.js'
import { normalizeItem } from './items.js'

/*
 * Routes du panier : toutes protégées, le jeton Keycloak est obligatoire.
 *   GET    /api/cart           -> [{ id, item: { id, name, price, ... } }]
 *   POST   /api/cart           body { itemId } -> { id, item }
 *   DELETE /api/cart/:lineId   -> 204
 *   DELETE /api/cart           -> 204 (vide le panier)
 */

const normalizeLine = (line) => ({ ...line, item: normalizeItem(line.item) })

export async function fetchCart(token) {
  return (await apiFetch('/api/cart', { token })).map(normalizeLine)
}

export async function addCartLine(token, itemId) {
  return normalizeLine(await apiFetch('/api/cart', { method: 'POST', token, body: { itemId } }))
}

export function deleteCartLine(token, lineId) {
  return apiFetch(`/api/cart/${encodeURIComponent(lineId)}`, { method: 'DELETE', token })
}

export function deleteCart(token) {
  return apiFetch('/api/cart', { method: 'DELETE', token })
}
