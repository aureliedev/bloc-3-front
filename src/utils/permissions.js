/*
 * Droits sur les items, d'après les règles de l'API (bloc-3-back, PR #10) :
 *   - rôle « admin » : crée, modifie et supprime tous les items ;
 *   - rôle « vendeur » : crée des items, et modifie ou supprime seulement les siens ;
 *   - rôle « acheteur » (par défaut) : lecture seule.
 * Ces fonctions ne servent qu'à l'affichage : c'est l'API qui refuse réellement l'action.
 */

// Propriétaire d'un item = identifiant Keycloak (sub) de son créateur, renvoyé par l'API dans owner_id.
// Si l'API ne renvoie pas encore ce champ, on ne peut pas savoir : on laisse l'action visible et l'API tranche.
export function isOwnItem(auth, item) {
  if (!item || !('owner_id' in item)) return true
  return Boolean(auth.user?.sub) && item.owner_id === auth.user.sub
}

// Accès à l'espace de gestion des items (pages /vendeur/...).
export function canManageItems(auth) {
  return auth.isAdmin || auth.isSeller
}

export function canCreateItem(auth) {
  return canManageItems(auth)
}

export function canEditItem(auth, item) {
  return auth.isAdmin || (auth.isSeller && isOwnItem(auth, item))
}

export function canDeleteItem(auth, item) {
  return auth.isAdmin || (auth.isSeller && isOwnItem(auth, item))
}
