import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { PlusCircle, Wallet } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { z } from 'zod'
import { listAccounts, createAccount } from '@/api/accounts'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { clearAuth } from '@/store/authSlice'

const schema = z.object({
  name: z.string().min(1, 'Account name is required'),
})

type FormData = z.infer<typeof schema>

function AccountSkeleton() {
  return (
    <Card>
      <CardHeader className="pb-1">
        <Skeleton className="h-4 w-32" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-8 w-24" />
      </CardContent>
    </Card>
  )
}

export default function DashboardPage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const userId = useAppSelector((s) => s.auth.userId)!
  const username = useAppSelector((s) => s.auth.username)!
  const [open, setOpen] = useState(false)

  const { data: accounts = [], isLoading } = useQuery({
    queryKey: ['accounts', userId],
    queryFn: () => listAccounts(userId),
  })

  const mutation = useMutation({
    mutationFn: (name: string) => createAccount(userId, name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accounts', userId] })
      setOpen(false)
      reset()
      toast.success('Account created')
    },
    onError: () => toast.error('Failed to create account'),
  })

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  function onSubmit(data: FormData) {
    mutation.mutate(data.name)
  }

  function handleLogout() {
    dispatch(clearAuth())
    navigate('/login')
  }

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-semibold">My Accounts</h1>
          <div className="flex gap-2">
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger render={<Button />}>
                <PlusCircle className="w-4 h-4 mr-2" />
                Add Account
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>New Account</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4 mt-2">
                  <div className="flex flex-col gap-1">
                    <Label htmlFor="name">Account Name</Label>
                    <Input id="name" placeholder="e.g. Chequing" {...register('name')} />
                    {errors.name && (
                      <p className="text-sm text-destructive">{errors.name.message}</p>
                    )}
                  </div>
                  <Button type="submit" disabled={isSubmitting || mutation.isPending}>
                    {mutation.isPending ? 'Creating...' : 'Create Account'}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
            <Button variant="outline" onClick={handleLogout}>Logout</Button>
          </div>
        </div>

        {isLoading && (
          <div className="flex flex-col gap-3">
            <AccountSkeleton />
            <AccountSkeleton />
            <AccountSkeleton />
          </div>
        )}

        {!isLoading && accounts.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 gap-3 text-muted-foreground">
            <Wallet className="w-10 h-10" />
            <p className="text-sm">No accounts yet. Add one to get started.</p>
          </div>
        )}

        {!isLoading && (
          <div className="flex flex-col gap-3">
            {accounts.map((account) => (
              <Card
                key={account.id}
                className="cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => navigate(`/${username}/accounts/${account.id}`)}
              >
                <CardHeader className="pb-1">
                  <CardTitle className="text-base">{account.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-semibold">
                    ${account.balance.toFixed(2)}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
