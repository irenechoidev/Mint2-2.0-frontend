import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate, useParams } from 'react-router-dom'
import { z } from 'zod'
import { listAccounts } from '@/api/accounts'
import { listTransactions, createTransaction } from '@/api/transactions'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useAppSelector } from '@/store/hooks'

const schema = z.object({
  title: z.string().min(1, 'Title is required'),
  amount: z.string().min(1, 'Amount is required').refine((v) => !isNaN(Number(v)), 'Amount must be a number'),
})

type FormData = z.infer<typeof schema>

export default function AccountDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const userId = useAppSelector((s) => s.auth.userId)!
  const [open, setOpen] = useState(false)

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

  const mutation = useMutation({
    mutationFn: ({ title, amount }: FormData) => createTransaction(id!, title, Number(amount)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions', id] })
      queryClient.invalidateQueries({ queryKey: ['accounts', userId] })
      setOpen(false)
      reset()
    },
  })

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  function onSubmit(data: FormData) {
    mutation.mutate(data)
  }

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Button variant="outline" size="sm" onClick={() => navigate('/dashboard')}>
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
              <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4 mt-2">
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
                <Button type="submit" disabled={mutation.isPending}>
                  {mutation.isPending ? 'Adding...' : 'Add Transaction'}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {isLoading && <p className="text-muted-foreground">Loading...</p>}

        {!isLoading && transactions.length === 0 && (
          <p className="text-muted-foreground">No transactions yet.</p>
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
      </div>
    </div>
  )
}
