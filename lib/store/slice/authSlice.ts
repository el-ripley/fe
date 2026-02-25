import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { User } from '@/types'


interface AuthState {
  isAuthenticated: boolean
  user: User | null
  isLoading: boolean
  error: string | null
  accessToken: string | null
  refreshToken: string | null
  isHydrated: boolean
}

// ✅ Always start with consistent initial state (no localStorage access)
const initialState: AuthState = {
  isAuthenticated: false,
  user: null,
  isLoading: false,
  error: null,
  accessToken: null,
  refreshToken: null,
  isHydrated: false,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload
    },
    setAuthenticated: (state, action: PayloadAction<boolean>) => {
      state.isAuthenticated = action.payload
    },
    setUser: (state, action: PayloadAction<User | null>) => {
      state.user = action.payload
      state.isAuthenticated = !!action.payload // Only set authenticated when we have user data
      
      // Persist authentication state
      if (typeof window !== 'undefined') {
        localStorage.setItem('isAuthenticated', String(!!action.payload))
      }
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload
    },
    setTokens: (state, action: PayloadAction<{ accessToken: string, refreshToken: string }>) => {
      state.accessToken = action.payload.accessToken
      state.refreshToken = action.payload.refreshToken
      // Don't set isAuthenticated here - wait for user data confirmation
      
      // Store in localStorage
      if (typeof window !== 'undefined') {
        localStorage.setItem('accessToken', action.payload.accessToken)
        localStorage.setItem('refreshToken', action.payload.refreshToken)
      }
    },
    logout: (state) => {
      state.isAuthenticated = false
      state.user = null
      state.error = null
      state.accessToken = null
      state.refreshToken = null
      
      // Clear from localStorage
      if (typeof window !== 'undefined') {
        localStorage.removeItem('accessToken')
        localStorage.removeItem('refreshToken')
        localStorage.removeItem('isAuthenticated')
      }
    },
    clearError: (state) => {
      state.error = null
    },
    // ✅ Add hydration action to load from localStorage after client mount
    hydrateFromStorage: (state) => {
      if (typeof window !== 'undefined') {
        const accessToken = localStorage.getItem('accessToken')
        const refreshToken = localStorage.getItem('refreshToken')
        const isAuthenticatedStored = localStorage.getItem('isAuthenticated') === 'true'
        
        if (accessToken && refreshToken) {
          state.accessToken = accessToken
          state.refreshToken = refreshToken
          state.isAuthenticated = isAuthenticatedStored
        }
        // Always set isHydrated to true after checking localStorage (even if no tokens found)
        state.isHydrated = true
      }
    }
  },
})

export const { 
  setLoading, 
  setAuthenticated, 
  setUser, 
  setError, 
  setTokens,
  logout, 
  clearError,
  hydrateFromStorage
} = authSlice.actions

export default authSlice.reducer
