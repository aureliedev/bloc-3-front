import { Link, useNavigate, useParams } from 'react-router-dom'
import { updateItem } from '../api/items.js'
import ItemForm from '../components/ItemForm.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { useItem } from '../hooks/useItems.js'
import { useToast } from '../hooks/useToast.js'
import { describeItemError } from '../utils/apiErrors.js'
import { canEditItem } from '../utils/permissions.js'

// Modification d'un item, prix compris (admin : tous les items ; vendeur : ses propres items). L'API remplace l'item entier : PUT /api/items/:id.
export default function SellerItemEdit() {
  const { id } = useParams()
  const { item, error, loading } = useItem(id)
  const auth = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()

  if (!item) {
    return (
      <section className="page-main narrow">
        <p className="eyebrow">Espace vendeur</p>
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

  // Item d'un autre vendeur (compte vendeur sans rôle admin) : l'API refuserait la modification (404).
  if (!canEditItem(auth, item)) {
    return (
      <section className="page-main narrow">
        <p className="eyebrow">Espace vendeur</p>
        <h1>Modification impossible</h1>
        <p className="muted">Vous ne pouvez modifier que les items que vous avez créés.</p>
        <Link className="primary-button" to={`/produit/${item.id}`}>
          Retour à l'item
        </Link>
      </section>
    )
  }

  async function handleSubmit(values) {
    const updated = await updateItem(await auth.getToken(), item.id, values)
    showToast(`${updated.name} a été mis à jour.`)
    navigate(`/produit/${updated.id}`)
  }

  return (
    <section className="seller-page page-main narrow">
      <p className="eyebrow">Espace vendeur · Modifier</p>
      <h1>{item.name}</h1>
      {/* key : un autre item réinitialise le formulaire. */}
      <ItemForm key={item.id} initialItem={item} submitLabel="Enregistrer" onSubmit={handleSubmit} describeError={describeItemError} />
      <Link className="secondary-link" to={`/produit/${item.id}`}>
        ← Retour à l'item
      </Link>
    </section>
  )
}
