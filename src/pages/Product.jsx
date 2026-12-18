import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { deleteItem } from '../api/items.js'
import { useAuth } from '../hooks/useAuth.js'
import { useItem } from '../hooks/useItems.js'
import { useToast } from '../hooks/useToast.js'
import { describeItemError } from '../utils/apiErrors.js'
import { canDeleteItem, canEditItem } from '../utils/permissions.js'
import { formatPrice } from '../utils/format.js'

// Détail d'un item : GET /api/items/:id. Selon ses droits (utils/permissions.js), l'utilisateur peut aussi
// le modifier ou le supprimer.
export default function Product() {
  const { id } = useParams()
  const { item, error, loading } = useItem(id)
  const auth = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const [deleting, setDeleting] = useState(false)

  if (!item) {
    return (
      <section className="page-main narrow">
        <p className="eyebrow">Détail</p>
        <h1>{loading ? 'Chargement…' : error ? 'Item indisponible' : 'Item introuvable'}</h1>
        {error && <p className="muted">{error.message}</p>}
        {!loading && (
          <Link className="primary-button" to="/catalogue">
            Retour au catalogue
          </Link>
        )}
      </section>
    )
  }

  async function handleDelete() {
    if (!window.confirm(`Supprimer définitivement « ${item.name} » du catalogue ?`)) return
    setDeleting(true)
    try {
      await deleteItem(await auth.getToken(), item.id)
      showToast(`${item.name} a été supprimé.`)
      navigate('/catalogue')
    } catch (deleteError) {
      setDeleting(false)
      showToast(describeItemError(deleteError, 'Suppression'))
    }
  }

  return (
    <section className="detail-page page-main">
      <div className="detail-visual">
        <span className="product-icon" aria-hidden="true">
          {item.icon}
        </span>
      </div>
      <div className="detail-copy">
        <p className="eyebrow">{item.label}</p>
        <h1>{item.name}</h1>
        <p className="detail-description">{item.description}</p>
        <strong className="detail-price">{formatPrice(item.price)}</strong>
        <div className="detail-actions">
          {canEditItem(auth, item) && (
            <Link className="primary-button" to={`/vendeur/items/${item.id}/modifier`}>
              Modifier l'item
            </Link>
          )}
          {canDeleteItem(auth, item) && (
            <button className="ghost-button" type="button" onClick={handleDelete} disabled={deleting}>
              {deleting ? 'Suppression…' : 'Supprimer'}
            </button>
          )}
          <Link className="secondary-link" to="/catalogue">
            ← Retour au catalogue
          </Link>
        </div>
      </div>
    </section>
  )
}
