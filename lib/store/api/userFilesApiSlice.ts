import { createApi } from '@reduxjs/toolkit/query/react'
import { createBaseQuery, commonApiConfig } from './baseQuery'
import { FileUploadResponse, ListMediaResponse, ListMediaParams, DeleteMediaResponse } from '@/types'

export const userFilesApiSlice = createApi({
  reducerPath: 'userFilesApi',
  baseQuery: createBaseQuery('/users/files'),
  ...commonApiConfig,
  endpoints: (builder) => ({
    // POST /users/files/upload - Upload multiple files (images and videos)
    uploadFiles: builder.mutation<FileUploadResponse, { formData: FormData; purpose?: 'facebook' | 'agent' | 'prompt' }>({
      query: ({ formData, purpose = 'facebook' }) => {
        const url = `/upload?purpose=${purpose}`;
        return {
          url,
          method: 'POST',
          body: formData,
          // Don't set Content-Type header, let the browser set it with boundary
          prepareHeaders: (headers: Headers) => {
            // Remove any existing Content-Type header to let the browser set it
            headers.delete('Content-Type');
            return headers;
          },
        };
      },
    }),
    
    // PATCH /users/files/media/{media_id}/description - Update media description
    updateMediaDescription: builder.mutation<{ success: boolean; message?: string }, { media_id: string; description: string | null }>({
      query: ({ media_id, description }) => ({
        url: `/media/${media_id}/description`,
        method: 'PATCH',
        body: description,
      }),
    }),

    // GET /users/files/media - List user's permanent media with pagination
    listMedia: builder.query<ListMediaResponse, ListMediaParams>({
      query: (params) => {
        const searchParams = new URLSearchParams();
        if (params.dangling !== undefined && params.dangling !== null) {
          searchParams.append('dangling', String(params.dangling));
        }
        if (params.page !== undefined) {
          searchParams.append('page', String(params.page));
        }
        if (params.limit !== undefined) {
          searchParams.append('limit', String(params.limit));
        }
        const queryString = searchParams.toString();
        return {
          url: `/media${queryString ? `?${queryString}` : ''}`,
        };
      },
    }),

    // DELETE /users/files/media - Delete user's media assets by IDs
    deleteMedia: builder.mutation<DeleteMediaResponse, { ids: string[] }>({
      query: ({ ids }) => ({
        url: `/media?ids=${ids.join(',')}`,
        method: 'DELETE',
      }),
    }),
  }),
})

export const {
  useUploadFilesMutation,
  useUpdateMediaDescriptionMutation,
  useListMediaQuery,
  useLazyListMediaQuery,
  useDeleteMediaMutation,
} = userFilesApiSlice
