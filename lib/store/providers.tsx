'use client'

import { Provider } from 'react-redux'
import { store } from './store'
import { useEffect, type ReactNode } from 'react'
import { hydrateFromStorage } from './slice/authSlice'

export function ReduxProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    // ✅ Load auth state from localStorage after client mount
    store.dispatch(hydrateFromStorage())
  }, [])

  return <Provider store={store}>{children}</Provider>
}
