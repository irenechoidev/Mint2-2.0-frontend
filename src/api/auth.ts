import client from './client'

type AuthResponse = { token: string }

export async function login(username: string, password: string): Promise<AuthResponse> {
  const res = await client.post<AuthResponse>('/auth/login', { username, password })
  return res.data
}

export async function register(
  email: string,
  username: string,
  password: string
): Promise<AuthResponse> {
  const res = await client.post<AuthResponse>('/auth/register', { email, username, password })
  return res.data
}
