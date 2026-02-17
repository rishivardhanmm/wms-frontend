import { useState } from 'react'
import './App.css'

function decodeUsername(jwt) {
  try {
    const payload = JSON.parse(atob(jwt.split('.')[1]))
    return payload?.sub || 'User'
  } catch {
    return 'User'
  }
}

function App() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [token, setToken] = useState(localStorage.getItem('jwt') || '')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'

  const handleLogin = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await fetch(`${apiBase}/authenticate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })

      if (!response.ok) {
        const message = await response.text()
        throw new Error(message || `Authentication failed (${response.status})`)
      }

      const jwt = await response.text()
      setToken(jwt)
      localStorage.setItem('jwt', jwt)
      setPassword('')
    } catch (requestError) {
      setError(requestError.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('jwt')
    setToken('')
    setUsername('')
    setPassword('')
  }

  if (token) {
    return (
      <main className="container">
        <section className="card">
          <h1>Welcome, {decodeUsername(token)}</h1>
          <p className="success">You are logged in.</p>
          <button type="button" className="secondary" onClick={handleLogout}>
            Logout
          </button>
        </section>
      </main>
    )
  }

  return (
    <main className="container">
      <section className="card">
        <h1>WMS Login</h1>

        <form onSubmit={handleLogin} className="form">
          <label htmlFor="username">Username</label>
          <input
            id="username"
            type="text"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            autoComplete="username"
            required
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        {error && <p className="error">{error}</p>}
      </section>
    </main>
  )
}

export default App
