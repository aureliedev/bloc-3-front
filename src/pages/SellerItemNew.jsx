import { Link, useNavigate } from 'react-router-dom'
import { createItem } from '../api/items.js'
import ItemForm from '../components/ItemForm.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { useToast } from '../hooks/useToast.js'
import { describeItemError } from '../utils/apiErrors.js'

// Création d'un item (rôle vendeur, voir SellerRoute dans App.jsx).
export default function SellerItemNew() {
  const { getToken } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()

  async function handleSubmit(item) {
    const created = await createItem(await getToken(), item)
    showToast(`${created.name} a été ajouté au catalogue.`)
    navigate(`/produit/${created.id}`)
  }

  return (
    <section className="seller-page page-main narrow">
      <p className="eyebrow">Espace vendeur</p>
      <h1>Nouvel item</h1>
      <ItemForm submitLabel="Créer l'item" onSubmit={handleSubmit} describeError={(error) => describeItemError(error, 'Création')} />
      <Link className="secondary-link" to="/catalogue">
        ← Retour au catalogue
      </Link>
    </section>
  )
}
