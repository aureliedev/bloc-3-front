import { useAuth } from '../hooks/useAuth.js'

// Page réservée aux utilisateurs connectés (voir ProtectedRoute dans App.jsx).
export default function Profile() {
  const { user, isSeller, isAdmin, logout } = useAuth()

  return (
    <section className="profile-page page-main narrow">
      <p className="eyebrow">Mon compte</p>
      <div className="profile-card">
        {user.picture && <img className="profile-avatar" src={user.picture} alt="" referrerPolicy="no-referrer" />}
        <div>
          <h1>{user.name || user.preferred_username}</h1>
          <p className="muted">{user.email}</p>
          <p className="muted">Compte {[isAdmin && 'administrateur', isSeller && 'vendeur'].filter(Boolean).join(' et ') || 'acheteur'}</p>
        </div>
      </div>
      <button className="ghost-button" type="button" onClick={logout}>
        Se déconnecter
      </button>
    </section>
  )
}
