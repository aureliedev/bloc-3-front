import { useCallback, useEffect, useRef } from 'react'
import { useAuth as useOidc } from 'react-oidc-context'

// Les jetons Keycloak ne durent que quelques minutes. Si le jeton a expiré (site rouvert plus tard,
// ordinateur en veille...), on le renouvelle ; si la session est terminée, on déconnecte l'utilisateur.
export default function SessionKeeper() {
  const { user, isLoading, events, signinSilent, removeUser } = useOidc()
  const renewing = useRef(false)

  const renew = useCallback(async () => {
    if (renewing.current) return
    renewing.current = true
    const renewed = await signinSilent()
    if (!renewed) await removeUser()
    renewing.current = false
  }, [signinSilent, removeUser])

  // Jeton expiré pendant que le site est ouvert.
  useEffect(() => events.addAccessTokenExpired(renew), [events, renew])

  // Jeton déjà expiré à l'ouverture du site.
  const expired = !isLoading && Boolean(user?.expired)
  useEffect(() => {
    if (expired) renew()
  }, [expired, renew])

  return null
}
