import { fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { API_CONFIG } from '../../config'
import { RootState } from '../store'

/**
 * Shared base query configuration for all API slices
 * Handles authentication headers, logging, and response parsing
 */
export const createBaseQuery = (apiPath: string = '') => {
  const baseUrl = apiPath ? `${API_CONFIG.BASE_URL}${apiPath}` : API_CONFIG.BASE_URL

  return fetchBaseQuery({
    baseUrl,
    prepareHeaders: (headers, { getState }) => {
      const state = getState() as RootState
      const { accessToken, refreshToken } = state.auth
      
      // Add ngrok warning skip header
      headers.set('ngrok-skip-browser-warning', 'true')
      
      // Add authentication headers
      if (accessToken) {
        headers.set('Authorization', `Bearer ${accessToken}`)
      }
      
      if (refreshToken) {
        headers.set('X-Refresh-Token', refreshToken)
      }
      
      return headers
    },
    responseHandler: async (response) => {
      
      if (response.status === 401) {
        console.log('❌ 401 Unauthorized - Token might be expired')
      }
      
      const text = await response.text()
      
      try {
        return JSON.parse(text)
      } catch {
        return text
      }
    },
  })
}

// Common API slice configuration
export const commonApiConfig = {
  keepUnusedDataFor: 300, // Keep cached data for 5 minutes
  refetchOnMountOrArgChange: 300, // Only refetch if data is older than 5 minutes
  refetchOnFocus: false, // Don't refetch when window regains focus
  refetchOnReconnect: false, // Don't refetch when reconnecting
}
