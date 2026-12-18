import { useToast } from '../hooks/useToast.js'

// Petit retour visuel après une action (suppression d'un item, erreur de connexion...).
export default function Toast() {
  const { toast } = useToast()
  return (
    <div className={`toast${toast ? ' visible' : ''}`} role="status" aria-live="polite">
      {toast}
    </div>
  )
}
