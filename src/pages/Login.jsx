import { useState } from 'react'

// Connexion simulée : aucun appel serveur, comme dans la version de référence.
export default function Login() {
  const [email, setEmail] = useState('demo@collector.shop')
  const [password, setPassword] = useState('demo')
  const [message, setMessage] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    setMessage(`Connexion simulée pour la démo (${email}).`)
  }

  return (
    <section className="auth-page page-main narrow">
      <p className="eyebrow">Espace membre</p>
      <h1>Connexion</h1>
      <form className="auth-form" onSubmit={handleSubmit}>
        <label>
          Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
        </label>
        <label>
          Mot de passe
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
          />
        </label>
        <button className="primary-button" type="submit">
          Se connecter
        </button>
        <p className="form-message" role="status">
          {message}
        </p>
      </form>
    </section>
  )
}
