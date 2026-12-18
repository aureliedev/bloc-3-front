// Simulation de Keycloak et de l'API pour les tests E2E.
const KEYCLOAK = 'http://keycloak.test/realms/collector-shop'
const OIDC = `${KEYCLOAK}/protocol/openid-connect`
const API = 'http://api.test'

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': 'authorization, content-type',
  'access-control-allow-methods': 'GET, POST, PUT, DELETE, OPTIONS',
}

// Comptes de démonstration du realm : « acheteur » est le rôle par défaut, « vendeur » gère ses items,
// « admin » gère tous les items.
export const USERS = {
  vendeur: { sub: 'seller-id', preferred_username: 'vendeur', given_name: 'Vera', roles: ['acheteur', 'vendeur'] },
  acheteur: { sub: 'user-id', preferred_username: 'user', given_name: 'Camille', roles: ['acheteur'] },
  admin: { sub: 'admin-id', preferred_username: 'admin', given_name: 'Ada', roles: ['acheteur', 'admin'] },
}

const base64url = (value) => Buffer.from(JSON.stringify(value)).toString('base64url')
// Jeton non signé : le front ne vérifie pas la signature (c'est le rôle de l'API).
const jwt = (payload) => `${base64url({ alg: 'none', typ: 'JWT' })}.${base64url(payload)}.signature`

const json = (route, status, body) =>
  route.fulfill({ status, headers: CORS, contentType: 'application/json', body: JSON.stringify(body) })

/**
 * Keycloak simulé : `user` est le compte qui se connecte sur la fausse page de connexion.
 */
export async function mockKeycloak(page, user) {
  let nonce

  await page.route(`${KEYCLOAK}/.well-known/openid-configuration`, (route) =>
    json(route, 200, {
      issuer: KEYCLOAK,
      authorization_endpoint: `${OIDC}/auth`,
      token_endpoint: `${OIDC}/token`,
      end_session_endpoint: `${OIDC}/logout`,
    }),
  )

  // Page de connexion : un lien renvoie vers le front avec un code d'autorisation.
  await page.route(`${OIDC}/auth?**`, (route) => {
    const url = new URL(route.request().url())
    nonce = url.searchParams.get('nonce') ?? undefined
    const back = new URL(url.searchParams.get('redirect_uri'))
    back.searchParams.set('state', url.searchParams.get('state'))
    back.searchParams.set('code', 'code-e2e')
    return route.fulfill({
      contentType: 'text/html',
      body: `<h1>Keycloak (simulé)</h1><a href="${back}">Se connecter en tant que ${user.preferred_username}</a>`,
    })
  })

  // Déconnexion : Keycloak termine la session puis renvoie vers post_logout_redirect_uri.
  await page.route(`${OIDC}/logout?**`, (route) => {
    const back = new URL(route.request().url()).searchParams.get('post_logout_redirect_uri')
    return route.fulfill({ status: 302, headers: { location: back } })
  })

  await page.route(`${OIDC}/token`, (route) => {
    const now = Math.floor(Date.now() / 1000)
    const { roles, ...profile } = user
    const claims = { ...profile, iss: KEYCLOAK, aud: 'collector-front', iat: now, exp: now + 3600 }
    return json(route, 200, {
      token_type: 'Bearer',
      expires_in: 3600,
      scope: 'openid profile email',
      id_token: jwt({ ...claims, nonce }),
      access_token: jwt({ ...claims, aud: 'collector-api', realm_access: { roles } }),
    })
  })
}

// Lit le jeton envoyé à l'API (sub et rôles), comme le ferait la passerelle.
function claimsOf(request) {
  const token = (request.headers().authorization || '').replace(/^Bearer /, '')
  try {
    const claims = JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString())
    return { sub: claims.sub, roles: claims.realm_access.roles }
  } catch {
    return null
  }
}

// Mêmes règles que le schéma zod du service catalogue (services/catalog/src/item-routes.js).
function validItem(body) {
  const text = (value, max) => typeof value === 'string' && value.trim().length > 0 && (!max || value.trim().length <= max)
  if (!body || typeof body !== 'object') return null
  const { name, category, label, price, icon, description } = body
  const ok =
    text(name, 120) &&
    text(category, 40) &&
    text(label, 80) &&
    text(description) &&
    text(icon) &&
    [...icon.trim()].length <= 8 &&
    typeof price === 'number' &&
    price >= 0 &&
    price < 100000000 &&
    Math.round(price * 100) / 100 === price
  if (!ok) return null
  const trim = (value) => value.trim()
  return { name: trim(name), category: trim(category), label: trim(label), price, icon: trim(icon), description: trim(description) }
}

/**
 * API simulée avec un catalogue en mémoire, mêmes règles que la passerelle et le catalogue (PR #10) :
 *   - POST : rôle admin ou vendeur, l'item appartient à son créateur (owner_id = sub) ;
 *   - PUT et DELETE : rôle admin pour tous les items, ou vendeur propriétaire de l'item (sinon 404) ;
 *   - autre rôle : 403.
 * L'item 1 appartient au compte `vendeur`, l'item 2 à un autre vendeur.
 * Renvoie les appels d'écriture reçus : [{ method, path, body }].
 * `writeStatus` force une réponse d'erreur sur POST, PUT et DELETE (ex. 403).
 */
export async function mockApi(page, { writeStatus } = {}) {
  const items = [
    { id: 1, name: 'Polaroid Land Camera', category: 'tech', label: 'Tech rétro', price: '145.00', icon: '◉', description: 'Un appareil instantané iconique.', owner_id: USERS.vendeur.sub },
    { id: 2, name: 'Walkman cassette', category: 'tech', label: 'Tech rétro', price: '89.90', icon: '▣', description: 'La musique partout, version 1980.', owner_id: 'other-seller-id' },
  ]
  let nextId = 3
  const writes = []

  await page.route(`${API}/**`, (route) => {
    const request = route.request()
    const url = new URL(request.url())
    const method = request.method()
    if (method === 'OPTIONS') return route.fulfill({ status: 204, headers: CORS })

    const isCollection = url.pathname === '/api/items'
    const itemMatch = url.pathname.match(/^\/api\/items\/(\d+)$/)
    const findItem = () => items.find((candidate) => candidate.id === Number(itemMatch[1]))

    if (method === 'GET' && isCollection) return json(route, 200, items)
    if (method === 'GET' && itemMatch) {
      const item = findItem()
      return item ? json(route, 200, item) : json(route, 404, { error: 'Item not found' })
    }

    const isWrite = (method === 'POST' && isCollection) || (['PUT', 'DELETE'].includes(method) && itemMatch)
    if (!isWrite) return json(route, 404, { error: 'Route not found' })

    const body = method === 'DELETE' ? undefined : request.postDataJSON()
    writes.push({ method, path: url.pathname, body })
    if (writeStatus) return json(route, writeStatus, { error: 'Forced error' })

    // Passerelle : jeton valide, puis rôle admin ou vendeur.
    const claims = claimsOf(request)
    if (!claims) return json(route, 401, { error: 'Bearer token required' })
    const isSeller = claims.roles.includes('vendeur')
    const isAdmin = claims.roles.includes('admin')
    if (!isAdmin && !isSeller) return json(route, 403, { error: 'Required role missing' })

    if (method === 'DELETE') {
      const index = items.findIndex(
        (candidate) => candidate.id === Number(itemMatch[1]) && (isAdmin || candidate.owner_id === claims.sub),
      )
      if (index === -1) return json(route, 404, { error: 'Item not found' })
      items.splice(index, 1)
      return route.fulfill({ status: 204, headers: CORS })
    }

    const valid = validItem(body)
    if (!valid) return json(route, 400, { error: 'A valid item is required' })
    const stored = { ...valid, price: valid.price.toFixed(2) }

    if (method === 'POST') {
      const created = { id: nextId++, ...stored, owner_id: claims.sub }
      items.push(created)
      return json(route, 201, created)
    }

    // Un vendeur ne modifie que ses propres items (l'item d'un autre donne 404) ; un admin les modifie tous.
    const item = findItem()
    if (!item || (!isAdmin && item.owner_id !== claims.sub)) return json(route, 404, { error: 'Item not found' })
    Object.assign(item, stored)
    return json(route, 200, item)
  })

  return { writes }
}

// Connexion complète depuis la page `from` : lien « Connexion » → Keycloak (simulé) → retour sur `from`.
export async function login(page, from = '/catalogue') {
  await page.goto(from)
  await page.getByRole('navigation').getByRole('link', { name: 'Connexion' }).click()
  await page.getByRole('button', { name: 'Se connecter' }).click()
  await page.getByRole('link', { name: /Se connecter en tant que/ }).click()
  await page.waitForURL((url) => url.pathname === from && !url.searchParams.has('code'))
}
