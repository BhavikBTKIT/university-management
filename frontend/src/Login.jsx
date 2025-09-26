import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const BASE_URL = 'http://localhost:8000' // backend url

async function extractError(res) {
  // res can be a Response or an Error
  try {
    if (!res) return 'Unknown error'
    // if it's already a Response instance
    if (typeof res.json === 'function') {
      const data = await res.json().catch(() => null)
      if (!data) return res.statusText || 'Request failed'
      if (data.detail) {
        if (Array.isArray(data.detail)) {
          return data.detail.map(d => d.msg || JSON.stringify(d)).join(', ')
        }
        if (typeof data.detail === 'string') return data.detail
        return JSON.stringify(data.detail)
      }
      if (data.message) return data.message
      return JSON.stringify(data)
    }
    // fallback
    return String(res)
  } catch (e) {
    return 'Something went wrong'
  }
}

export default function Login() {
  const [mode, setMode] = useState('login') // 'login' or 'register'
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const nav = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (mode === 'login') {
        // login (form-url-encoded because many backends use this)
        const body = new URLSearchParams()
        body.append('username', username)
        body.append('password', password)

        const res = await fetch(`${BASE_URL}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: body.toString()
        })

        if (!res.ok) {
          const msg = await extractError(res)
          throw new Error(msg)
        }

        const data = await res.json().catch(() => ({}))
        // try common token keys
        const token = data.access_token || data.token || data.accessToken || data.jwt
        if (!token) {
          // maybe backend returned the whole user and token is not required — handle gracefully
          console.warn('No token found in login response', data)
          // store a placeholder so Home can still attempt /me if desired
          localStorage.setItem('token', '')
        } else {
          localStorage.setItem('token', token)
        }
        // navigate to dashboard
        nav('/')
      } else {
        // register (JSON body; many APIs accept JSON)
        const payload = { username, password }
        if (email) payload.email = email

        const res = await fetch(`${BASE_URL}/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        })

        if (!res.ok) {
          const msg = await extractError(res)
          throw new Error(msg)
        }

        // registration ok
        alert('Registered successfully — please log in.')
        setMode('login')
        setPassword('')
        setEmail('')
      }
    } catch (err) {
      setError(err.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#f6f8fa',
      padding: 20
    }}>
      <div style={{
        width: '100%',
        maxWidth: 420,
        background: 'white',
        padding: 24,
        borderRadius: 12,
        boxShadow: '0 6px 24px rgba(0,0,0,0.08)'
      }}>
        <h2 style={{
      fontSize: "28px",
      fontWeight: "700",
      textAlign: "center",
      marginBottom: "20px",
     color: "#1e3a8a", // deep indigo
    letterSpacing: "1px",
    textTransform: "uppercase",
    borderBottom: "3px solid #2563eb",
    paddingBottom: "8px"
  }} >College Management and learning Portal</h2>
        <h2 style={{ textAlign: 'center', marginBottom: 12 }}>
          {mode === 'login' ? 'Log in' : 'Create account'}
        </h2>

        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 16 }}>
          <button
            type="button"
            onClick={() => setMode('login')}
            style={{
              padding: '8px 12px',
              borderRadius: 8,
              border: 'none',
              cursor: 'pointer',
              background: mode === 'login' ? '#2563eb' : '#e6eefb',
              color: mode === 'login' ? 'white' : 'black'
            }}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            style={{
              padding: '8px 12px',
              borderRadius: 8,
              border: 'none',
              cursor: 'pointer',
              background: mode === 'register' ? '#2563eb' : '#e6eefb',
              color: mode === 'register' ? 'white' : 'black'
            }}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 12 }}>
          <input
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            style={{ padding: 10, borderRadius: 8, border: '1px solid #ddd' }}
          />

          {mode === 'register' && (
            <input
              placeholder="Email (optional)"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{ padding: 10, borderRadius: 8, border: '1px solid #ddd' }}
            />
          )}

          <input
            placeholder="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{ padding: 10, borderRadius: 8, border: '1px solid #ddd' }}
          />

          <button
            type="submit"
            disabled={loading}
            style={{
              padding: 12,
              borderRadius: 8,
              border: 'none',
              background: '#2563eb',
              color: 'white',
              fontWeight: '600',
              cursor: 'pointer',
              opacity: loading ? 0.7 : 1
            }}
          >
            {loading ? 'Please wait...' : (mode === 'login' ? 'Log in' : 'Create account')}
          </button>

          {error && (
            <div style={{ color: 'crimson', textAlign: 'center' }}>{error}</div>
          )}
        </form>
      </div>
    </div>
  )
}
