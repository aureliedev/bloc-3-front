import { useEffect, useState } from 'react'
import { getProducts } from '../api/products.js'
import { fallbackProducts } from '../data/products.js'

// Affiche tout de suite les données de secours, puis les remplace par celles de l'API.
export function useProducts() {
  const [products, setProducts] = useState(fallbackProducts)
  const [loading, setLoading] = useState(true)
  const [fromApi, setFromApi] = useState(false)

  useEffect(() => {
    let cancelled = false
    getProducts().then((result) => {
      if (cancelled) return
      setProducts(result.products)
      setFromApi(result.fromApi)
      setLoading(false)
    })
    return () => {
      cancelled = true
    }
  }, [])

  return { products, loading, fromApi }
}
