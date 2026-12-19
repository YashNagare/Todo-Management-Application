export interface RegisterCredentials {
  name: string
  email: string
  password: string
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface AccessTokenResponse {
  accessToken: string
  tokenType: string
  expiresIn: number
}

async function post(path: string, body: object, failureMessage: string) {
  const response = await fetch(`/api/v1/auth/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    throw new Error(failureMessage)
  }

  const result: unknown = await response.json()
  return result
}

export async function register(credentials: RegisterCredentials) {
  await post(
    'register',
    credentials,
    'Registration failed. Check your details or try another email address.',
  )
}

function isAccessTokenResponse(value: unknown): value is AccessTokenResponse {
  return (
    typeof value === 'object' &&
    value !== null &&
    'accessToken' in value &&
    typeof value.accessToken === 'string' &&
    'tokenType' in value &&
    typeof value.tokenType === 'string' &&
    'expiresIn' in value &&
    typeof value.expiresIn === 'number' &&
    Number.isFinite(value.expiresIn) &&
    value.expiresIn > 0
  )
}

export async function login(credentials: LoginCredentials) {
  const response: unknown = await post(
    'login',
    credentials,
    'Login failed. Check your email and password.',
  )

  if (!isAccessTokenResponse(response)) {
    throw new Error('The server returned an invalid login response.')
  }

  return response
}
