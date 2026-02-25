import { createApi } from '@reduxjs/toolkit/query/react'
import { createBaseQuery, commonApiConfig } from './baseQuery'
import { UserMeResponse, LogoutResponse } from '@/types'

export const authApiSlice = createApi({
  reducerPath: 'authApi',
  baseQuery: createBaseQuery(), // Use shared base query
  tagTypes: ['User', 'Auth'],
  ...commonApiConfig,
  endpoints: (builder) => ({
    // Get current user information
    getCurrentUser: builder.query<UserMeResponse, void>({
      query: () => '/users/me',
      providesTags: ['User'],
      keepUnusedDataFor: 300,
      // Only allow one concurrent request
      serializeQueryArgs: ({ endpointName }) => {
        return endpointName
      },
    }),

    // Logout user
    logout: builder.mutation<LogoutResponse, void>({
      query: () => ({
        url: '/auth/logout',
        method: 'POST',
      }),
      invalidatesTags: ['User', 'Auth'],
    }),
  }),
})

export const {
  useGetCurrentUserQuery,
  useLazyGetCurrentUserQuery,
  useLogoutMutation,
} = authApiSlice
