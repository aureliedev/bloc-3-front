import { useAuth } from '../hooks/useAuth.js'

// Page réservée aux utilisateurs connectés (voir ProtectedRoute dans App.jsx).
export default function Profile() {
  const { user, logout } = useAuth()

  return (
    <section className="profile-page page-main narrow">
      <p className="eyebrow">Mon compte</p>
      <div className="profile-card">
        {user.picture && <img className="profile-avatar" src={user.picture} alt="" referrerPolicy="no-referrer" />}
        <div>
          <h1>{user.name || user.nickname}</h1>
          <p className="muted">{user.email}</p>
          {user.email_verified === false && <p className="notice">Pensez à vérifier votre adresse email.</p>}
        </div>
      </div>
      <button className="ghost-button" type="button" onClick={logout}>
        Se déconnecter
      </button>
    </section>
  )
}
