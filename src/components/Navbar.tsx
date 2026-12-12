import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { clearAuth } from '@/store/authSlice'

export default function Navbar() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const username = useAppSelector((s) => s.auth.username)

  function handleLogout() {
    dispatch(clearAuth())
    navigate('/login')
  }

  return (
    <nav className="border-b px-6 py-3 flex items-center justify-between">
      <span
        className="text-lg font-semibold text-primary cursor-pointer"
        onClick={() => navigate(`/${username}/accounts`)}
      >
        Mint
      </span>
      <div className="flex items-center gap-4">
        <span className="text-sm text-muted-foreground">{username}</span>
        <Button variant="outline" size="sm" onClick={handleLogout}>Logout</Button>
      </div>
    </nav>
  )
}
