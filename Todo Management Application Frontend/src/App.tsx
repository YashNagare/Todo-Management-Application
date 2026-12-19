import { useEffect, useState } from 'react'
import './App.css'
import AuthPanel from './features/auth/AuthPanel'
import type { AccessTokenResponse } from './features/auth/authApi'
import TodoWorkspace from './features/todos/TodoWorkspace'

interface AuthSession extends AccessTokenResponse {
  expiresAt: number
}

function App() {
  const [authView, setAuthView] = useState<'login' | 'register' | null>(null)
  const [session, setSession] = useState<AuthSession | null>(null)
  const [notice, setNotice] = useState('')
  const [todayLabel] = useState(() =>
    new Intl.DateTimeFormat(undefined, {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    }).format(new Date()),
  )

  useEffect(() => {
    if (!session) {
      return
    }

    const remainingTime = Math.max(0, session.expiresAt - Date.now())
    const timerId = window.setTimeout(() => {
      setSession(null)
      setNotice('Your session expired. Please log in again.')
    }, remainingTime)

    return () => window.clearTimeout(timerId)
  }, [session])

  function handleRegistered(email: string) {
    setAuthView('login')
    setNotice(`Account created for ${email}. You can log in now.`)
  }

  function handleAuthenticated(response: AccessTokenResponse) {
    setSession({
      ...response,
      expiresAt: Date.now() + response.expiresIn * 1000,
    })
    setAuthView(null)
    setNotice('')
  }

  function handleUnauthorized() {
    setSession(null)
    setNotice('Your session expired. Please log in again.')
  }

  if (session) {
    return (
      <div className="dashboard-shell">
        <aside className="dashboard-sidebar">
          <a className="brand" href="/" aria-label="Todo home">
            <span className="brand-mark" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <path
                  d="m7.5 12.5 3 3 6.5-7"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <rect
                  x="3.5"
                  y="3.5"
                  width="17"
                  height="17"
                  rx="5"
                  stroke="currentColor"
                  strokeWidth="1.7"
                />
              </svg>
            </span>
            <span>daymark</span>
          </a>
          <nav className="dashboard-nav" aria-label="Main navigation">
            <a className="dashboard-nav-link active" href="#tasks">
              <span aria-hidden="true">▦</span>
              Tasks
            </a>
            <a className="dashboard-nav-link" href="#calendar">
              <span aria-hidden="true">▣</span>
              Calendar
            </a>
          </nav>
          <div className="sidebar-account">
            <span className="account-avatar" aria-hidden="true">D</span>
            <span>My workspace</span>
          </div>
        </aside>

        <main className="dashboard-main">
          <header className="dashboard-topbar">
            <p className="dashboard-date">{todayLabel}</p>
            <button
              className="text-button"
              onClick={() => {
                setSession(null)
                setNotice('')
              }}
              type="button"
            >
              Log out
            </button>
          </header>
          {notice && (
            <p className="form-message form-success" role="status">
              {notice}
            </p>
          )}
          <TodoWorkspace
            onUnauthorized={handleUnauthorized}
            token={`${session.tokenType} ${session.accessToken}`}
          />
        </main>
      </div>
    )
  }

  return (
    <main className="workspace">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Todo home">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="m7.5 12.5 3 3 6.5-7"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <rect
                x="3.5"
                y="3.5"
                width="17"
                height="17"
                rx="5"
                stroke="currentColor"
                strokeWidth="1.7"
              />
            </svg>
          </span>
          <span>daymark</span>
        </a>
        <span className="topbar-note">A little more focus, every day.</span>
        <nav className="auth-actions" aria-label="Account">
          <>
              <button
                className="text-button"
                onClick={() => {
                  setNotice('')
                  setAuthView('login')
                }}
                type="button"
              >
                Log in
              </button>
              <button
                className="nav-register"
                onClick={() => {
                  setNotice('')
                  setAuthView('register')
                }}
                type="button"
              >
                Register
              </button>
          </>
        </nav>
      </header>

      <section className="welcome" aria-labelledby="welcome-title">
        <p className="eyebrow">
          {session
            ? 'YOUR SPACE TO GET THINGS DONE'
            : 'A CALMER WAY TO GET THINGS DONE'}
        </p>
        <h1 id="welcome-title">
          Make room for
          <br />
          <span>what matters.</span>
        </h1>
        <p className="welcome-copy">
          {session
            ? 'Plan your day, keep track of what matters, and make meaningful progress — one task at a time.'
            : 'Create an account or log in to organize your tasks, track priorities, and make meaningful progress.'}
        </p>
      </section>

      {notice && (
        <p className="form-message form-success" role="status">
          {notice}
        </p>
      )}
      {authView && (
        <AuthPanel
          key={authView}
          mode={authView}
          onAuthenticated={handleAuthenticated}
          onClose={() => setAuthView(null)}
          onRegistered={handleRegistered}
        />
      )}

      <section className="landing-panel" aria-label="How it works">
        <div className="landing-step">
          <span>01</span>
          <div>
            <h2>Capture your tasks</h2>
            <p>Keep the things you need to do in one simple workspace.</p>
          </div>
        </div>
        <div className="landing-step">
          <span>02</span>
          <div>
            <h2>Choose what matters</h2>
            <p>Set priorities, due dates, and a status for every task.</p>
          </div>
        </div>
        <div className="landing-step">
          <span>03</span>
          <div>
            <h2>Make steady progress</h2>
            <p>Update, complete, and manage your list as your day changes.</p>
          </div>
        </div>
      </section>

      <footer className="footer">
        <span>Small steps add up.</span>
        <span>Todo Management Application</span>
      </footer>
    </main>
  )
}

export default App
