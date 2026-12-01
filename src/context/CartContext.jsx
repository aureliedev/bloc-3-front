import { useCallback, useEffect, useRef, useState } from 'react'
import { CartContext } from '../hooks/useCart.js'

const STORAGE_KEY = 'collector-cart'

function readCart() {
  try {
    const cart = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    return Array.isArray(cart) ? cart : []
  } catch {
    return []
  }
}

// Panier partagé par toutes les pages, conservé dans le navigateur (localStorage).
export function CartProvider({ children }) {
  const [items, setItems] = useState(readCart)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [toast, setToast] = useState('')
  const toastTimer = useRef(null)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
      // Stockage indisponible (navigation privée...) : le panier reste en mémoire.
    }
  }, [items])

  // Bloque le défilement de la page quand le panneau panier est ouvert.
  useEffect(() => {
    document.body.style.overflow = drawerOpen ? 'hidden' : ''
  }, [drawerOpen])

  const showToast = useCallback((message) => {
    setToast(message)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(''), 2200)
  }, [])

  const addItem = useCallback(
    (product) => {
      setItems((cart) => [...cart, product])
      showToast(`${product.name} a rejoint votre sélection.`)
    },
    [showToast],
  )

  const removeItem = useCallback((index) => {
    setItems((cart) => cart.filter((_, i) => i !== index))
  }, [])

  const clearCart = useCallback(() => setItems([]), [])

  // La commande est uniquement simulée : aucun paiement réel.
  const checkout = useCallback(() => {
    if (!items.length) return showToast('Votre panier est encore vide.')
    setItems([])
    showToast('Commande simulée. Merci pour votre curiosité !')
  }, [items.length, showToast])

  const total = items.reduce((sum, item) => sum + Number(item.price), 0)

  const value = {
    items,
    count: items.length,
    total,
    addItem,
    removeItem,
    clearCart,
    checkout,
    drawerOpen,
    openDrawer: () => setDrawerOpen(true),
    closeDrawer: () => setDrawerOpen(false),
    toast,
    showToast,
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

