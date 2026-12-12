import client from './client'

export type User = {
  id: string
  email: string
  username: string
}

export async function getMe(): Promise<User> {
  const res = await client.get<{ user: User }>('/users/me')
  return res.data.user
}
