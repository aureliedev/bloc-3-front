import { parsePriceInput } from './price.js'

// Mêmes limites que le schéma de validation du service catalogue (services/catalog/src/item-routes.js).
const TEXT_FIELDS = [
  { field: 'name', label: 'Le nom', max: 120 },
  { field: 'category', label: 'La catégorie', max: 40 },
  { field: 'label', label: 'Le libellé', max: 80 },
  { field: 'description', label: 'La description' },
]
export const MAX_ICON_LENGTH = 8

// Valeurs du formulaire (texte) à partir d'un item de l'API, ou vides pour une création.
export function toFormValues(item) {
  return {
    name: item?.name ?? '',
    category: item?.category ?? 'tech',
    label: item?.label ?? '',
    price: item ? item.price.toFixed(2).replace('.', ',') : '',
    icon: item?.icon ?? '',
    description: item?.description ?? '',
  }
}

/**
 * Vérifie le formulaire avant l'envoi.
 * Renvoie { item } (prêt pour l'API) si tout est valide, sinon { errors } : un message par champ.
 */
export function validateItemForm(values) {
  const errors = {}
  const item = {}

  for (const { field, label, max } of TEXT_FIELDS) {
    const text = String(values[field] ?? '').trim()
    if (!text) errors[field] = `${label} est obligatoire.`
    else if (max && text.length > max) errors[field] = `${label} ne peut pas dépasser ${max} caractères.`
    item[field] = text
  }

  const icon = String(values.icon ?? '').trim()
  if (!icon) errors.icon = "L'icône est obligatoire."
  else if ([...icon].length > MAX_ICON_LENGTH) errors.icon = `L'icône ne peut pas dépasser ${MAX_ICON_LENGTH} caractères.`
  item.icon = icon

  const { value, error } = parsePriceInput(values.price)
  if (error) errors.price = error
  item.price = value

  return Object.keys(errors).length ? { errors } : { item }
}
