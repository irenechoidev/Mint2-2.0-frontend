import client from './client'

export type Transaction = {
  id: string
  accountId: string
  title: string
  amount: number
  category?: string
}

export async function listTransactions(accountId: string): Promise<Transaction[]> {
  const res = await client.get<{ account_transactions: Transaction[] }>(
    `/accounts/account_transaction/list/${accountId}`
  )
  return res.data.account_transactions
}

export async function createTransaction(
  accountId: string,
  title: string,
  amount: number
): Promise<void> {
  await client.post('/accounts/account_transaction', { accountId, title, amount })
}
