import client from './client'

export async function askAgent(accountId: string, question: string): Promise<string> {
  const res = await client.post<{ answer: string }>(`/accounts/${accountId}/agent`, { question })
  return res.data.answer
}
