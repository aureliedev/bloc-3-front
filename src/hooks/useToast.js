import { createContext, useContext } from 'react'

export const ToastContext = createContext(null)

// Notification affichée en bas de l'écran : { toast, showToast(message) }.
export function useToast() {
  const context = useContext(ToastContext)
  if (!context) throw new Error('useToast doit être utilisé dans <ToastProvider>')
  return context
}
