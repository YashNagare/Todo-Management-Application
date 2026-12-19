import { useState, type FormEvent } from 'react'
import {
  login,
  register,
  type AccessTokenResponse,
} from './authApi'

interface AuthPanelProps {
  mode: 'login' | 'register'
  onClose: () => void
  onRegistered: (email: string) => void
  onAuthenticated: (response: AccessTokenResponse) => void
}

function AuthPanel({
  mode,
  onClose,
  onRegistered,
  onAuthenticated,
}: AuthPanelProps) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      if (mode === 'register') {
        await register({ name: name.trim(), email: email.trim(), password })
        onRegistered(email.trim())
      } else {
        const response = await login({ email: email.trim(), password })
        onAuthenticated(response)
      }
    } catch (requestError) {
      setError(
        requestError instanceof TypeError
          ? 'Could not reach the server. Make sure the backend is running.'
          : requestError instanceof Error
            ? requestError.message
            : 'Something went wrong. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="auth-panel" aria-labelledby="auth-title">
      <div className="auth-heading">
        <div>
          <p className="panel-kicker">YOUR WORKSPACE</p>
          <h2 id="auth-title">
            {mode === 'register' ? 'Create your account' : 'Welcome back'}
          </h2>
        </div>
        <button className="text-button" type="button" onClick={onClose}>
          Close
        </button>
      </div>

      <form className="auth-form" onSubmit={handleSubmit}>
        {mode === 'register' && (
          <label>
            Name
            <input
              autoComplete="name"
              maxLength={100}
              name="name"
              onChange={(event) => setName(event.target.value)}
              required
              value={name}
            />
          </label>
        )}
        <label>
          Email
          <input
            autoComplete="email"
            maxLength={320}
            name="email"
            onChange={(event) => setEmail(event.target.value)}
            required
            type="email"
            value={email}
          />
        </label>
        <label>
          Password
          <input
            autoComplete={
              mode === 'register' ? 'new-password' : 'current-password'
            }
            maxLength={128}
            minLength={mode === 'register' ? 8 : undefined}
            name="password"
            onChange={(event) => setPassword(event.target.value)}
            required
            type="password"
            value={password}
          />
          {mode === 'register' && (
            <span className="field-hint">Use at least 8 characters.</span>
          )}
        </label>
        {error && (
          <p className="form-message form-error" role="alert">
            {error}
          </p>
        )}
        <button className="submit-button" disabled={isSubmitting} type="submit">
          {isSubmitting
            ? 'Please wait…'
            : mode === 'register'
              ? 'Create account'
              : 'Log in'}
        </button>
      </form>
    </section>
  )
}

export default AuthPanel
