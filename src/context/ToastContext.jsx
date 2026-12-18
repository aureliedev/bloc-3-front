import { useCallback, useEffect, useRef, useState } from 'react'
import { useAuth } from '../hooks/useAuth.js'
import { ToastContext } from '../hooks/useToast.js'

// Notification partagée par toutes les pages (suppression d'un item, erreur de connexion...).
export function ToastProvider({ children }) {
  const { error } = useAuth()
  const [toast, setToast] = useState('')
  const timer = useRef(null)

  const showToast = useCallback((message) => {
    setToast(message)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setToast(''), 2400)
  }, [])

  // Échec de connexion (Keycloak arrêté, connexion annulée...) : visible depuis toutes les pages.
  const authError = error?.message
  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect
    if (authError) showToast(`Connexion impossible : ${authError}`)
  }, [authError, showToast])

  return <ToastContext.Provider value={{ toast, showToast }}>{children}</ToastContext.Provider>
}
