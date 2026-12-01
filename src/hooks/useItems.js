import { useEffect, useState } from 'react'
import { getItem, getItems } from '../api/items.js'

// Liste des items du magasin (GET /api/items).
export function useItems() {
  const [state, setState] = useState({ items: [], loading: true, fromApi: false })

  useEffect(() => {
    let cancelled = false
    getItems().then((result) => {
      if (!cancelled) setState({ ...result, loading: false })
    })
    return () => {
      cancelled = true
    }
  }, [])

  return state
}

// Détail d'un item (GET /api/items/:id).
export function useItem(id) {
  const [state, setState] = useState({ id, item: null, loading: true })

  useEffect(() => {
    let cancelled = false
    getItem(id).then((result) => {
      if (!cancelled) setState({ id, item: result.item, loading: false })
    })
    return () => {
      cancelled = true
    }
  }, [id])

  // Pendant le changement d'item, on n'affiche pas l'ancien.
  return state.id === id ? state : { item: null, loading: true }
}
