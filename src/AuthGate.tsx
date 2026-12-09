import { useEffect, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { isCloudEnabled, supabase } from './lib/supabase'
import './AuthGate.css'

interface AuthGateProps {
  children: ReactNode
}

export default function AuthGate({ children }: AuthGateProps) {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [authorized, setAuthorized] = useState(false)
  const [role, setRole] = useState('')

  useEffect(() => {
    if (!supabase) {
      setLoading(false)
      return
    }

    let active = true

    const checkProfile = async (currentSession: Session | null) => {
      if (!active) return

      setSession(currentSession)
      setAuthorized(false)
      setRole('')

      if (!currentSession) {
        setLoading(false)
        return
      }

      const { data, error } = await supabase!
        .from('profiles')
        .select('role, is_active')
        .eq('id', currentSession.user.id)
        .maybeSingle()

      if (!active) return

      if (error || !data || !data.is_active) {
        setError('Your account does not have permission to access PULSE.')
        setLoading(false)
        return
      }

      setRole(data.role)
      setAuthorized(true)
      setError('')
      setLoading(false)
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, currentSession) => {
      void checkProfile(currentSession)
    })

    supabase.auth.getSession().then(({ data }) => {
      void checkProfile(data.session)
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setBusy(true)

    if (!supabase) {
      setError('PULSE cloud connection is not configured.')
      setBusy(false)
      return
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })

    if (error) {
      setError(error.message)
    }

    setBusy(false)
  }

  const handleLogout = async () => {
    if (!supabase) return

    await supabase.auth.signOut()
    setSession(null)
    setAuthorized(false)
    setRole('')
    setPassword('')
    setError('')
  }

  if (!isCloudEnabled || !supabase) {
    return (
      <div className="pulse-auth-screen">
        <div className="pulse-auth-card">
          <h1>PULSE</h1>
          <p>Cloud connection unavailable.</p>
          <p>Check your local Supabase configuration.</p>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="pulse-auth-screen">
        <div className="pulse-auth-card">
          <div className="pulse-loader" />
          <h2>Connecting to PULSE</h2>
          <p>Verifying secure access...</p>
        </div>
      </div>
    )
  }

  if (session && authorized) {
    return (
      <div className="pulse-secure-app">
        <div className="pulse-session-bar">
          <span>
            <span className="pulse-status-dot" />
            Secure workspace
          </span>

          <span className="pulse-user-info">
            {session.user.email} · {role}
          </span>

          <button onClick={handleLogout}>
            Sign out
          </button>
        </div>

        {children}
      </div>
    )
  }

  if (session && !authorized) {
    return (
      <div className="pulse-auth-screen">
        <div className="pulse-auth-card">
          <h1>PULSE</h1>
          <p>Business Intelligence</p>

          <div className="pulse-error">
            {error || 'Your account is awaiting authorization.'}
          </div>

          <button className="pulse-login-button" onClick={handleLogout}>
            Sign out
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="pulse-auth-screen">
      <div className="pulse-auth-card">
        <div className="pulse-brand-mark">P</div>

        <h1>PULSE</h1>
        <p className="pulse-subtitle">
          The intelligence behind business growth.
        </p>

        <div className="pulse-login-heading">
          Private Workspace Access
        </div>

        <form onSubmit={handleLogin}>
          <label htmlFor="pulse-email">Email address</label>

          <input
            id="pulse-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Enter your email"
            autoComplete="username"
            required
          />

          <label htmlFor="pulse-password">Password</label>

          <input
            id="pulse-password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter your password"
            autoComplete="current-password"
            required
          />

          {error && (
            <div className="pulse-error">
              {error}
            </div>
          )}

          <button
            className="pulse-login-button"
            type="submit"
            disabled={busy}
          >
            {busy ? 'Signing in...' : 'Access PULSE'}
          </button>
        </form>

        <div className="pulse-auth-footer">
          Authorized users only
          <span>
            Open this site in Chrome or Edge, then choose Install app from the
            browser menu on Android or desktop.
          </span>
        </div>
      </div>
    </div>
  )
}