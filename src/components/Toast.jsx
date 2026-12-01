import { useCart } from '../hooks/useCart.js'

// Petit retour visuel après une action (ajout au panier, commande...).
export default function Toast() {
  const { toast } = useCart()
  return (
    <div className={`toast${toast ? ' visible' : ''}`} role="status" aria-live="polite">
      {toast}
    </div>
  )
}
