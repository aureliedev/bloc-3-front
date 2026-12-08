import { useCallback, useEffect, useState } from 'react'
import { getItem, getItems } from '../api/items.js'

// Lance la requête `load` et suit son état. Une nouvelle fonction `load` relance la requête.
function useRequest(load) {
  const [state, setState] = useState({ load: null, data: undefined, error: null })

  useEffect(() => {
    let cancelled = false
    load().then(
      (data) => !cancelled && setState({ load, data, error: null }),
      (error) => !cancelled && setState({ load, data: undefined, error }),
    )
    return () => {
      cancelled = true
    }
  }, [load])

  // Tant que la réponse ne correspond pas à la requête en cours, on n'affiche pas l'ancienne.
  if (state.load !== load) return { data: undefined, error: null, loading: true }
  return { data: state.data, error: state.error, loading: false }
}

// Liste des items du magasin (GET /api/items).
export function useItems() {
  const { data, error, loading } = useRequest(getItems)
  return { items: data ?? [], error, loading }
}

// Détail d'un item (GET /api/items/:id).
export function useItem(id) {
  const load = useCallback(() => getItem(id), [id])
  const { data, error, loading } = useRequest(load)
  return { item: data ?? null, error, loading }
}
