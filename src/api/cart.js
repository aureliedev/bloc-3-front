import { ApiUnavailableError, apiFetch } from './client.js'
import { normalizeItem } from './items.js'

/*
 * Routes du panier : toutes protégées, le jeton Keycloak est obligatoire.
 *   GET    /api/cart           -> [{ id, item: { id, name, price, ... } }]
 *   POST   /api/cart           body { itemId } -> { id, item }
 *   DELETE /api/cart/:lineId   -> 204
 *   DELETE /api/cart           -> 204 (vide le panier)
 *
 * Tant que l'API n'existe pas, le panier est simulé dans le localStorage,
 * séparément pour chaque utilisateur connecté (userId = identifiant Keycloak).
 */

const normalizeLine = (line) => ({ ...line, item: normalizeItem(line.item) })

// ---------- Simulation locale (API injoignable) ----------
const storageKey = (userId) => `collector-cart:${userId}`

function readLocal(userId) {
  try {
    const lines = JSON.parse(localStorage.getItem(storageKey(userId)) || '[]')
    return Array.isArray(lines) ? lines : []
  } catch {
    return []
  }
}

function writeLocal(userId, lines) {
  try {
    localStorage.setItem(storageKey(userId), JSON.stringify(lines))
  } catch {
    // Stockage indisponible : rien à faire.
  }
}

// Essaie l'API ; si elle est injoignable, exécute la version locale.
async function withFallback(callApi, callLocal) {
  try {
    return await callApi()
  } catch (error) {
    if (!(error instanceof ApiUnavailableError)) throw error
    console.warn('Panier simulé localement :', error.message)
    return callLocal()
  }
}

// ---------- Fonctions utilisées par l'application ----------
export function fetchCart({ token, userId }) {
  return withFallback(
    async () => (await apiFetch('/api/cart', { token })).map(normalizeLine),
    () => readLocal(userId),
  )
}

export function addCartLine({ token, userId }, item) {
  return withFallback(
    async () => normalizeLine(await apiFetch('/api/cart', { method: 'POST', token, body: { itemId: item.id } })),
    () => {
      const line = { id: crypto.randomUUID(), item }
      writeLocal(userId, [...readLocal(userId), line])
      return line
    },
  )
}

export function deleteCartLine({ token, userId }, lineId) {
  return withFallback(
    () => apiFetch(`/api/cart/${encodeURIComponent(lineId)}`, { method: 'DELETE', token }),
    () => writeLocal(userId, readLocal(userId).filter((line) => line.id !== lineId)),
  )
}

export function deleteCart({ token, userId }) {
  return withFallback(
    () => apiFetch('/api/cart', { method: 'DELETE', token }),
    () => writeLocal(userId, []),
  )
}
