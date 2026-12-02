import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { addCartLine, deleteCart, deleteCartLine, fetchCart } from '../api/cart.js'
import { useAuth } from '../hooks/useAuth.js'
import { CartContext } from '../hooks/useCart.js'

// Item choisi par un visiteur : conservé pendant l'aller-retour vers la page de connexion Keycloak.
const PENDING_KEY = 'collector-pending-item'

function savePendingItem(item) {
  try {
    sessionStorage.setItem(PENDING_KEY, JSON.stringify(item))
  } catch {
    // Stockage indisponible : l'item ne sera simplement pas ajouté après la connexion.
  }
}

// Lit l'item en attente et le supprime aussitôt, pour ne l'ajouter qu'une seule fois.
function takePendingItem() {
  try {
    const raw = sessionStorage.getItem(PENDING_KEY)
    sessionStorage.removeItem(PENDING_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

/*
 * Panier partagé par toutes les pages.
 * Rôles :
 *   - visiteur (non connecté) : peut voir les items, mais pas utiliser le panier ;
 *   - membre (connecté via Keycloak) : peut lire, ajouter et retirer des items du panier.
 */
export function CartProvider({ children }) {
  const auth = useAuth()
  // Panier chargé, associé à l'utilisateur à qui il appartient.
  const [cart, setCart] = useState({ userId: null, lines: [] })
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [toast, setToast] = useState('')
  const toastTimer = useRef(null)

  // Toujours la dernière version de auth, utilisable dans les callbacks.
  const authRef = useRef(auth)
  useLayoutEffect(() => {
    authRef.current = auth
  })

  const canEditCart = auth.isAuthenticated
  const userId = auth.user?.sub
  // Déconnecté : panier vide. Connecté : panier de cet utilisateur une fois chargé.
  const lines = canEditCart && cart.userId === userId ? cart.lines : []
  const loading = canEditCart && cart.userId !== userId
  const setLines = useCallback((update) => setCart((current) => ({ ...current, lines: update(current.lines) })), [])

  const showToast = useCallback((message) => {
    setToast(message)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(''), 2400)
  }, [])

  // Échec de connexion (Keycloak arrêté, connexion annulée...) : visible depuis toutes les pages.
  const authError = auth.error?.message
  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect
    if (authError) showToast(`Connexion impossible : ${authError}`)
  }, [authError, showToast])

  // Identité envoyée à l'API : jeton Keycloak + identifiant utilisateur.
  const getSession = useCallback(async () => {
    const { getToken, user } = authRef.current
    let token
    try {
      token = await getToken()
    } catch (error) {
      console.warn('Jeton Keycloak indisponible :', error.message)
    }
    return { token, userId: user?.sub }
  }, [])

  // Refuse l'action si l'utilisateur n'est pas connecté, et l'envoie vers la connexion.
  // pendingItem : item choisi avant la connexion, ajouté au panier au retour de Keycloak.
  const requireLogin = useCallback(
    (message, pendingItem) => {
      const { configured, isAuthenticated, login } = authRef.current
      if (isAuthenticated) return false
      if (!configured) {
        showToast('Connexion indisponible : Keycloak n’est pas configuré.')
        return true
      }
      if (pendingItem) savePendingItem(pendingItem)
      showToast(message)
      login('/panier')
      return true
    },
    [showToast],
  )

  // GET : charge le panier de l'utilisateur à la connexion.
  useEffect(() => {
    if (!canEditCart || !userId) return
    let cancelled = false
    getSession()
      .then((session) => fetchCart(session))
      .then((data) => !cancelled && setCart({ userId, lines: data }))
      .catch((error) => {
        if (cancelled) return
        setCart({ userId, lines: [] })
        showToast(`Panier indisponible : ${error.message}`)
      })
    return () => {
      cancelled = true
    }
  }, [canEditCart, userId, getSession, showToast])

  // Bloque le défilement de la page quand le panneau panier est ouvert.
  useEffect(() => {
    document.body.style.overflow = drawerOpen ? 'hidden' : ''
  }, [drawerOpen])

  // CREATE : ajoute un item au panier.
  const addItem = useCallback(
    async (item) => {
      if (requireLogin('Connectez-vous pour ajouter des items au panier.', item)) return
      try {
        const line = await addCartLine(await getSession(), item)
        setLines((current) => [...current, line])
        showToast(`${item.name} a rejoint votre sélection.`)
      } catch (error) {
        showToast(`Ajout impossible : ${error.message}`)
      }
    },
    [requireLogin, getSession, showToast, setLines],
  )

  // Au retour de la connexion, une fois le panier chargé : ajoute l'item choisi avant la connexion.
  useEffect(() => {
    if (!canEditCart || loading) return
    const item = takePendingItem()
    // addItem est asynchrone : l'état n'est modifié qu'après la réponse de l'API.
    // oxlint-disable-next-line react/set-state-in-effect
    if (item) addItem(item)
  }, [canEditCart, loading, addItem])

  // DELETE : retire une ligne du panier.
  const removeLine = useCallback(
    async (lineId) => {
      if (requireLogin('Connectez-vous pour modifier le panier.')) return
      try {
        await deleteCartLine(await getSession(), lineId)
        setLines((current) => current.filter((line) => line.id !== lineId))
      } catch (error) {
        showToast(`Suppression impossible : ${error.message}`)
      }
    },
    [requireLogin, getSession, showToast, setLines],
  )

  // DELETE : vide tout le panier.
  const clearCart = useCallback(async () => {
    if (requireLogin('Connectez-vous pour modifier le panier.')) return
    try {
      await deleteCart(await getSession())
      setLines(() => [])
    } catch (error) {
      showToast(`Impossible de vider le panier : ${error.message}`)
    }
  }, [requireLogin, getSession, showToast, setLines])

  // Commande simulée (aucun paiement réel) : vide le panier.
  const checkout = useCallback(async () => {
    if (requireLogin('Connectez-vous pour passer commande.')) return
    if (!lines.length) return showToast('Votre panier est encore vide.')
    try {
      await deleteCart(await getSession())
      setLines(() => [])
      const name = authRef.current.user?.given_name || authRef.current.user?.name
      showToast(`Commande simulée${name ? `, merci ${name}` : ''} !`)
    } catch (error) {
      showToast(`Commande impossible : ${error.message}`)
    }
  }, [requireLogin, getSession, showToast, setLines, lines.length])

  const openDrawer = useCallback(() => setDrawerOpen(true), [])
  const closeDrawer = useCallback(() => setDrawerOpen(false), [])
  const total = lines.reduce((sum, line) => sum + Number(line.item.price), 0)

  const value = {
    lines,
    count: lines.length,
    total,
    loading,
    canEditCart,
    addItem,
    removeLine,
    clearCart,
    checkout,
    login: () => authRef.current.login(window.location.pathname),
    drawerOpen,
    openDrawer,
    closeDrawer,
    toast,
    showToast,
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
