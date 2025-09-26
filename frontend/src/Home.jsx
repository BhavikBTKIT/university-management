import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

const BASE_URL = 'http://localhost:8000' // same as Login.jsx

async function extractError(res) {
  try {
    if (!res) return 'Unknown error'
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
    return String(res)
  } catch {
    return 'Something went wrong'
  }
}

export default function Home() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const nav = useNavigate()

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      // not logged in
      nav('/login')
      return
    }

    const fetchUser = async () => {
      setLoading(true)
      setError('')
      try {
        const res = await fetch(`${BASE_URL}/me`, {
          headers: {
            Authorization: token ? `Bearer ${token}` : ''
          }
        })
        if (!res.ok) {
          const msg = await extractError(res)
          throw new Error(msg)
        }
        const data = await res.json().catch(() => null)
        setUser(data)
      } catch (err) {
        // if token invalid or other error, drop to login
        console.warn('Failed to fetch /me:', err.message || err)
        localStorage.removeItem('token')
        nav('/login')
      } finally {
        setLoading(false)
      }
    }

    fetchUser()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('token')
    nav('/login')
  }

  if (loading) {
    return <div style={{ padding: 24 }}>Loading...</div>
  }

  return (
    <div style={{ padding: 24 }}>
      <div style={{
        maxWidth: 760,
        margin: '0 auto',
        background: 'white',
        padding: 20,
        borderRadius: 12,
        boxShadow: '0 6px 20px rgba(0,0,0,0.06)'
      }}>
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1>Welcome back!</h1>
          <div>
            <button onClick={handleLogout} style={{
              padding: '8px 12px',
              borderRadius: 8,
              border: 'none',
              background: '#ef4444',
              color: 'white',
              cursor: 'pointer'
            }}>
              Logout
            </button>
          </div>
        </header>

        <main style={{ marginTop: 18 }}>
          {user ? (
            <>
              <p><strong>Username:</strong> {user.username || user.name || '—'}</p>
              {user.email && <p><strong>Email:</strong> {user.email}</p>}
             
            </>
          ) : (
            <p>No user data returned from /me.</p>
          )}
        </main>
      </div>
    </div>
  )
}
