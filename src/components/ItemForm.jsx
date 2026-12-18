import { useId, useState } from 'react'
import { categories } from '../data/categories.js'
import { MAX_ICON_LENGTH, toFormValues, validateItemForm } from '../utils/item.js'

const CATEGORY_OPTIONS = categories.filter((category) => category.value !== 'all')

/**
 * Formulaire d'item, partagé par la création et la modification.
 * onSubmit(item) reçoit l'item validé et renvoie une promesse ; une erreur rejetée est affichée.
 */
export default function ItemForm({ initialItem, submitLabel, onSubmit, describeError }) {
  const [values, setValues] = useState(() => toFormValues(initialItem))
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const baseId = useId()

  // Catégorie inconnue de la liste (créée ailleurs) : on la propose quand même pour ne pas la perdre.
  const options = CATEGORY_OPTIONS.some((option) => option.value === values.category)
    ? CATEGORY_OPTIONS
    : [...CATEGORY_OPTIONS, { value: values.category, label: values.category }]

  function update(field) {
    return (event) => setValues((current) => ({ ...current, [field]: event.target.value }))
  }

  // Choisir une catégorie propose son libellé, si le vendeur n'en a pas déjà saisi un autre.
  function updateCategory(event) {
    const category = event.target.value
    setValues((current) => {
      const previous = CATEGORY_OPTIONS.find((option) => option.value === current.category)?.label
      const label = !current.label || current.label === previous ? (CATEGORY_OPTIONS.find((o) => o.value === category)?.label ?? '') : current.label
      return { ...current, category, label }
    })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')
    const { item, errors: fieldErrors } = validateItemForm(values)
    if (fieldErrors) {
      setErrors(fieldErrors)
      return
    }

    setErrors({})
    setSaving(true)
    try {
      await onSubmit(item)
    } catch (error) {
      setFormError(describeError(error))
    } finally {
      setSaving(false)
    }
  }

  // Attributs communs : identifiant, message d'erreur lié au champ.
  const fieldProps = (field) => ({
    id: `${baseId}-${field}`,
    value: values[field],
    onChange: update(field),
    disabled: saving,
    'aria-invalid': Boolean(errors[field]),
    'aria-describedby': errors[field] ? `${baseId}-${field}-error` : undefined,
  })
  const fieldError = (field) =>
    errors[field] && (
      <p id={`${baseId}-${field}-error`} className="field-error">
        {errors[field]}
      </p>
    )

  return (
    <form className="item-form" onSubmit={handleSubmit} noValidate>
      <div className="form-field">
        <label htmlFor={`${baseId}-name`}>Nom</label>
        <input type="text" autoComplete="off" maxLength={120} {...fieldProps('name')} />
        {fieldError('name')}
      </div>

      <div className="form-grid">
        <div className="form-field">
          <label htmlFor={`${baseId}-category`}>Catégorie</label>
          <select {...fieldProps('category')} onChange={updateCategory}>
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          {fieldError('category')}
        </div>

        <div className="form-field">
          <label htmlFor={`${baseId}-label`}>Libellé affiché</label>
          <input type="text" autoComplete="off" maxLength={80} placeholder="ex. Tech rétro" {...fieldProps('label')} />
          {fieldError('label')}
        </div>

        <div className="form-field">
          <label htmlFor={`${baseId}-price`}>Prix (€)</label>
          <input type="text" inputMode="decimal" autoComplete="off" placeholder="ex. 175,50" {...fieldProps('price')} />
          {fieldError('price')}
        </div>

        <div className="form-field">
          <label htmlFor={`${baseId}-icon`}>Icône</label>
          <input type="text" autoComplete="off" placeholder="ex. ◉" {...fieldProps('icon')} />
          <span className="field-hint">Un symbole ou emoji, {MAX_ICON_LENGTH} caractères au plus.</span>
          {fieldError('icon')}
        </div>
      </div>

      <div className="form-field">
        <label htmlFor={`${baseId}-description`}>Description</label>
        <textarea rows={4} {...fieldProps('description')} />
        {fieldError('description')}
      </div>

      {formError && (
        <p className="form-error" role="alert">
          {formError}
        </p>
      )}

      <div>
        <button className="primary-button" type="submit" disabled={saving}>
          {saving ? 'Enregistrement…' : submitLabel}
        </button>
      </div>
    </form>
  )
}
