// Plus grand prix accepté par la base (colonne NUMERIC(10, 2)).
export const MAX_PRICE = 99_999_999.99

/**
 * Vérifie un prix saisi au clavier : nombre ≥ 0 avec au plus deux décimales (virgule ou point).
 * Renvoie { value } si la saisie est valide, sinon { error } avec un message à afficher.
 */
export function parsePriceInput(raw) {
  const text = String(raw ?? '').replace(/\s/g, '')

  if (!text) return { error: 'Saisissez un prix.' }
  if (/^-/.test(text)) return { error: 'Le prix doit être supérieur ou égal à 0.' }
  if (/^\d+[.,]\d{3,}$/.test(text)) return { error: 'Le prix ne peut pas avoir plus de deux décimales.' }
  if (!/^\d+(?:[.,]\d{1,2})?$/.test(text)) {
    return { error: 'Prix invalide : saisissez un nombre, par exemple 175 ou 175,50.' }
  }

  const value = Number(text.replace(',', '.'))
  if (value > MAX_PRICE) return { error: 'Le prix ne peut pas dépasser 99 999 999,99 €.' }
  return { value }
}
