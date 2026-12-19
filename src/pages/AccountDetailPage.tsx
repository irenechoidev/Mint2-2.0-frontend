import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Receipt } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { z } from 'zod'
import { askAgent } from '@/api/agent'
import { listAccounts } from '@/api/accounts'
import { listTransactions, createTransaction } from '@/api/transactions'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import Navbar from '@/components/Navbar'
import { useAppSelector } from '@/store/hooks'

const transactionSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  amount: z.string().min(1, 'Amount is required').refine((v) => !isNaN(Number(v)), 'Amount must be a number'),
})

type TransactionFormData = z.infer<typeof transactionSchema>

type ChatMessage = {
  question: string
  answer: string
}

export default function AccountDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const userId = useAppSelector((s) => s.auth.userId)!
  const username = useAppSelector((s) => s.auth.username)!
  const [open, setOpen] = useState(false)
  const [question, setQuestion] = useState('')
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([])

  const { data: accounts = [] } = useQuery({
    queryKey: ['accounts', userId],
    queryFn: () => listAccounts(userId),
  })

  const account = accounts.find((a) => a.id === id)

  const { data: transactions = [], isLoading } = useQuery({
    queryKey: ['transactions', id],
    queryFn: () => listTransactions(id!),
    enabled: !!id,
  })

  const transactionMutation = useMutation({
    mutationFn: ({ title, amount }: TransactionFormData) => createTransaction(id!, title, Number(amount)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions', id] })
      queryClient.invalidateQueries({ queryKey: ['accounts', userId] })
      setOpen(false)
      reset()
      toast.success('Transaction added')
    },
    onError: () => toast.error('Failed to add transaction'),
  })

  const agentMutation = useMutation({
    mutationFn: (q: string) => askAgent(id!, q),
    onSuccess: (answer) => {
      setChatHistory((prev) => [...prev, { question, answer }].slice(-5))
      setQuestion('')
    },
  })

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<TransactionFormData>({ resolver: zodResolver(transactionSchema) })

  function onSubmitTransaction(data: TransactionFormData) {
    transactionMutation.mutate(data)
  }

  function onAsk() {
    if (!question.trim()) return
    agentMutation.mutate(question)
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-2xl mx-auto p-6">
        <div className="flex items-center gap-3 mb-6">
          <Button variant="outline" size="sm" onClick={() => navigate(`/${username}/accounts`)}>
            ← Back
          </Button>
          <h1 className="text-2xl font-semibold">{account?.name ?? 'Account'}</h1>
        </div>

        <Card className="mb-6">
          <CardHeader className="pb-1">
            <CardTitle className="text-sm text-muted-foreground font-normal">Balance</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold">${account?.balance.toFixed(2) ?? '0.00'}</p>
          </CardContent>
        </Card>

        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-medium">Transactions</h2>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger render={<Button />}>
              Add Transaction
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>New Transaction</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit(onSubmitTransaction)} className="flex flex-col gap-4 mt-2">
                <div className="flex flex-col gap-1">
                  <Label htmlFor="title">Title</Label>
                  <Input id="title" placeholder="e.g. Groceries" {...register('title')} />
                  {errors.title && (
                    <p className="text-sm text-destructive">{errors.title.message}</p>
                  )}
                </div>
                <div className="flex flex-col gap-1">
                  <Label htmlFor="amount">Amount</Label>
                  <Input id="amount" type="number" step="0.01" placeholder="e.g. -42.50" {...register('amount')} />
                  {errors.amount && (
                    <p className="text-sm text-destructive">{errors.amount.message}</p>
                  )}
                </div>
                <Button type="submit" disabled={transactionMutation.isPending}>
                  {transactionMutation.isPending ? 'Adding...' : 'Add Transaction'}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {isLoading && (
          <div className="flex flex-col gap-2">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        )}

        {!isLoading && transactions.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 gap-3 text-muted-foreground">
            <Receipt className="w-8 h-8" />
            <p className="text-sm">No transactions yet.</p>
          </div>
        )}

        {transactions.length > 0 && (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.map((tx) => (
                <TableRow key={tx.id}>
                  <TableCell>{tx.title}</TableCell>
                  <TableCell className="text-muted-foreground">{tx.category ?? '—'}</TableCell>
                  <TableCell className={`text-right font-medium ${tx.amount < 0 ? 'text-destructive' : 'text-primary'}`}>
                    {tx.amount < 0 ? '-' : '+'}${Math.abs(tx.amount).toFixed(2)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}

        <div className="mt-8">
          <h2 className="text-lg font-medium mb-4">Financial Agent</h2>

          <div className="flex gap-2 mb-4">
            <Input
              placeholder="e.g. What are my subscriptions?"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && onAsk()}
            />
            <Button onClick={onAsk} disabled={agentMutation.isPending || !question.trim()}>
              {agentMutation.isPending ? 'Thinking...' : 'Ask'}
            </Button>
          </div>

          {agentMutation.isError && (
            <p className="text-sm text-destructive mb-4">Something went wrong. Please try again.</p>
          )}

          <div className="flex flex-col gap-4">
            {[...chatHistory].reverse().map((msg, i) => (
              <Card key={i}>
                <CardHeader className="pb-1">
                  <CardTitle className="text-sm text-muted-foreground font-normal">Q: {msg.question}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm whitespace-pre-wrap">{msg.answer}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
