import client from './client'

export type Account = {
  id: string
  userId: string
  name: string
  balance: number
}

export async function listAccounts(userId: string): Promise<Account[]> {
  const res = await client.get<{ accounts: Account[] }>(`/accounts/list/${userId}`)
  return res.data.accounts
}

export async function createAccount(userId: string, name: string): Promise<void> {
  await client.post('/accounts', { userId, name })
}
