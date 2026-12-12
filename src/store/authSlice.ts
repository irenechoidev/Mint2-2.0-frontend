import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

type AuthState = {
  token: string | null
  userId: string | null
  username: string | null
}

const initialState: AuthState = {
  token: localStorage.getItem('token'),
  userId: localStorage.getItem('userId'),
  username: localStorage.getItem('username'),
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuth(state, action: PayloadAction<{ token: string; userId: string; username: string }>) {
      state.token = action.payload.token
      state.userId = action.payload.userId
      state.username = action.payload.username
      localStorage.setItem('token', action.payload.token)
      localStorage.setItem('userId', action.payload.userId)
      localStorage.setItem('username', action.payload.username)
    },
    clearAuth(state) {
      state.token = null
      state.userId = null
      state.username = null
      localStorage.removeItem('token')
      localStorage.removeItem('userId')
      localStorage.removeItem('username')
    },
  },
})

export const { setAuth, clearAuth } = authSlice.actions
export default authSlice.reducer
