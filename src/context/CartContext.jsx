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
 * Panier partagé par toutes les pages, enregistré par l'API.
 * Rôles :
 *   - visiteur (non connecté) : peut voir les items, mais pas utiliser le panier ;
 *   - membre (connecté via Keycloak) : peut lire, ajouter et retirer des items du panier.
 * Les boutons du panier ne sont affichés qu'aux membres : seul l'ajout (bouton « + ») gère le cas du visiteur.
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

  // Jeton Keycloak à envoyer à l'API. Sans jeton, l'API répondra 401 et le message s'affichera.
  const getToken = useCallback(async () => {
    try {
      return await authRef.current.getToken()
    } catch (error) {
      console.warn('Jeton Keycloak indisponible :', error.message)
    }
  }, [])

  // GET : charge le panier de l'utilisateur à la connexion.
  useEffect(() => {
    if (!canEditCart || !userId) return
    let cancelled = false
    getToken()
      .then(fetchCart)
      .then((data) => !cancelled && setCart({ userId, lines: data }))
      .catch((error) => {
        if (cancelled) return
        setCart({ userId, lines: [] })
        showToast(`Panier indisponible : ${error.message}`)
      })
    return () => {
      cancelled = true
    }
  }, [canEditCart, userId, getToken, showToast])

  // Bloque le défilement de la page quand le panneau panier est ouvert.
  useEffect(() => {
    document.body.style.overflow = drawerOpen ? 'hidden' : ''
  }, [drawerOpen])

  // POST : ajoute un item. Un visiteur est envoyé vers la connexion, et l'item est ajouté à son retour.
  const addItem = useCallback(
    async (item) => {
      const { configured, isAuthenticated, login } = authRef.current
      if (!isAuthenticated) {
        if (!configured) return showToast('Connexion indisponible : Keycloak n’est pas configuré.')
        savePendingItem(item)
        showToast('Connectez-vous pour ajouter des items au panier.')
        return login('/panier')
      }
      try {
        const line = await addCartLine(await getToken(), item.id)
        setLines((current) => [...current, line])
        showToast(`${item.name} a rejoint votre sélection.`)
      } catch (error) {
        showToast(`Ajout impossible : ${error.message}`)
      }
    },
    [getToken, showToast, setLines],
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
  async function removeLine(lineId) {
    try {
      await deleteCartLine(await getToken(), lineId)
      setLines((current) => current.filter((line) => line.id !== lineId))
    } catch (error) {
      showToast(`Suppression impossible : ${error.message}`)
    }
  }

  // DELETE : vide tout le panier. Renvoie true si l'API a accepté.
  async function clearCart(errorLabel = 'Impossible de vider le panier') {
    try {
      await deleteCart(await getToken())
      setLines(() => [])
      return true
    } catch (error) {
      showToast(`${errorLabel} : ${error.message}`)
      return false
    }
  }

  // Commande simulée (aucun paiement réel) : vide le panier.
  async function checkout() {
    if (!lines.length) return showToast('Votre panier est encore vide.')
    if (!(await clearCart('Commande impossible'))) return
    const name = auth.user?.given_name || auth.user?.name
    showToast(`Commande simulée${name ? `, merci ${name}` : ''} !`)
  }

  const openDrawer = useCallback(() => setDrawerOpen(true), [])
  const closeDrawer = useCallback(() => setDrawerOpen(false), [])

  const value = {
    lines,
    count: lines.length,
    total: lines.reduce((sum, line) => sum + line.item.price, 0),
    loading,
    canEditCart,
    addItem,
    removeLine,
    clearCart: () => clearCart(),
    checkout,
    login: () => auth.login(window.location.pathname),
    drawerOpen,
    openDrawer,
    closeDrawer,
    toast,
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
