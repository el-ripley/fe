import { createApi } from "@reduxjs/toolkit/query/react";
import { createBaseQuery, commonApiConfig } from "./baseQuery";
import {
  UserMemoryResponse,
} from "@/types/api/user-memory.api";

export const usersApiSlice = createApi({
  reducerPath: "usersApi",
  baseQuery: createBaseQuery("/users"),
  tagTypes: ["UserMemory"],
  ...commonApiConfig,
  endpoints: (builder) => ({
    getCurrentUserMemory: builder.query<UserMemoryResponse, void>({
      query: () => "/memory",
      providesTags: ["UserMemory"],
    }),

    deleteCurrentUserMemory: builder.mutation<{ deleted: boolean }, void>({
      query: () => ({
        url: "/memory",
        method: "DELETE",
      }),
      invalidatesTags: ["UserMemory"],
    }),
  }),
});

export const {
  useGetCurrentUserMemoryQuery,
  useLazyGetCurrentUserMemoryQuery,
  useDeleteCurrentUserMemoryMutation,
} = usersApiSlice;
