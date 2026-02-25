'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { useSelector, useDispatch } from 'react-redux'
import { RootState } from '../../lib/store/store'
import { useGetCurrentUserQuery } from '../../lib/store/api/authApiSlice'
import { setUser, logout as logoutAction } from '../../lib/store/slice/authSlice'

interface ProtectedRouteProps {
  children: ReactNode
  requireAuth?: boolean
}

export default function ProtectedRoute({ 
  children, 
  requireAuth = true 
}: ProtectedRouteProps) {
  const router = useRouter()
  const dispatch = useDispatch()
  const { isAuthenticated, accessToken, refreshToken, user, isHydrated } = useSelector((state: RootState) => state.auth)
  
  // Check if we have authentication or tokens but no user data - need to fetch user
  const shouldFetchUser = (isAuthenticated || (accessToken && refreshToken)) && !user
  
  const { 
    data: userData, 
    isLoading: isUserLoading, 
    error: userError,
    isSuccess 
  } = useGetCurrentUserQuery(undefined, {
    skip: !shouldFetchUser // Only fetch if we have tokens but no user data
  })
  
  const [hasRedirected, setHasRedirected] = useState(false)
  const [isClient, setIsClient] = useState(false)

  // Prevent hydration mismatch
  useEffect(() => {
    setIsClient(true)
  }, [])

  // Update user in Redux when API data is fetched successfully
  useEffect(() => {
    if (userData && isSuccess) {
      const userFromApi = {
        id: userData.user.id,
        name: userData.facebook_user?.name || '',
        gender: '',
        locale: userData.facebook_user?.locale || '',
        last_name: '',
        first_name: userData.facebook_user?.name || '',
        profile_pic: userData.facebook_user?.picture || '',
        created_at: userData.user.created_at,
        updated_at: userData.user.updated_at,
        roles: userData.roles,
        facebook_user: userData.facebook_user,
        subscriptions: userData.subscriptions,
        page_admins: userData.page_admins,
      }
      dispatch(setUser(userFromApi))
    }
  }, [userData, isSuccess, dispatch])

  // Handle authentication error - clear invalid tokens and redirect
  useEffect(() => {
    if (requireAuth && userError && !hasRedirected) {
      console.error('Authentication error - clearing invalid tokens:', userError)
      dispatch(logoutAction())
      setHasRedirected(true)
      router.push('/')
    }
  }, [requireAuth, userError, hasRedirected, dispatch, router])

  // Handle missing authentication - redirect to home (but wait for hydration first)
  useEffect(() => {
    if (requireAuth && isHydrated && !isUserLoading && !hasRedirected && (!accessToken || !refreshToken)) {
      console.log('No valid tokens, redirecting to home')
      setHasRedirected(true)
      router.push('/')
    }
  }, [requireAuth, isHydrated, isUserLoading, hasRedirected, accessToken, refreshToken, router])

  // Prevent hydration mismatch - wait for client mount
  if (!isClient) {
    return <>{children}</>
  }

  // Show loading while hydrating or fetching user data
  if (requireAuth && (!isHydrated || (shouldFetchUser && isUserLoading))) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-900">Checking login...</h2>
        </div>
      </div>
    )
  }

  // If auth is required but user is not authenticated (after hydration), don't render children
  if (requireAuth && isHydrated && !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900">You need to sign-in to access this page</h2>
          <button 
            onClick={() => router.push('/')}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Back to home
          </button>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
