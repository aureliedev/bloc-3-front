import { ApiError } from '../api/client.js'

// Message à afficher pour une erreur renvoyée par POST, PUT ou DELETE /api/items.
export function describeItemError(error, action = 'Enregistrement') {
  if (!(error instanceof ApiError)) return `${action} impossible : ${error.message}.`
  switch (error.status) {
    case 400:
      return 'Item refusé par le serveur : vérifiez que tous les champs sont remplis et valides.'
    case 401:
      return 'Votre session a expiré : reconnectez-vous puis recommencez.'
    case 403:
      return "Accès refusé : votre compte n'a pas le rôle nécessaire pour cette action."
    case 404:
      // L'API répond aussi 404 quand un vendeur (sans rôle admin) vise l'item d'un autre vendeur.
      return "Cet item n'existe plus, ou il ne vous appartient pas : un vendeur ne peut modifier ou supprimer que ses propres items."
    default:
      return `${action} impossible (erreur ${error.status}). Réessayez plus tard.`
  }
}
