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
      return 'Accès refusé : seul un vendeur peut créer, modifier ou supprimer un item.'
    case 404:
      return "Cet item n'existe plus."
    default:
      return `${action} impossible (erreur ${error.status}). Réessayez plus tard.`
  }
}
