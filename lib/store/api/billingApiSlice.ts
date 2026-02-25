import { createApi } from "@reduxjs/toolkit/query/react";

import { createBaseQuery, commonApiConfig } from "./baseQuery";
import { AllowedModelPricing } from "@/types";
import {
  CreditBalanceResponse,
  CreditTransactionsResponse,
  CheckoutResponse,
  TopupCheckoutRequest,
  SePayTopupInfoResponse,
} from "@/types/api/billing.api";

export interface ModelListResponse {
  models: AllowedModelPricing[];
}

export interface GetTransactionsArgs {
  limit?: number;
  offset?: number;
  /** Filter by status when API supports it */
  status?: string;
  /** Filter by transaction_type when API supports it */
  transaction_type?: string;
}

export const billingApiSlice = createApi({
  reducerPath: "billingApi",
  baseQuery: createBaseQuery("/billing"),
  tagTypes: ["Models", "Balance", "Transactions"],
  ...commonApiConfig,
  endpoints: (builder) => ({
    getModels: builder.query<ModelListResponse, void>({
      query: () => "/models",
      providesTags: ["Models"],
    }),
    getBalance: builder.query<CreditBalanceResponse, void>({
      query: () => "/balance",
      providesTags: ["Balance"],
    }),
    getTransactions: builder.query<
      CreditTransactionsResponse,
      GetTransactionsArgs
    >({
      query: ({ limit = 20, offset = 0, status, transaction_type }) => {
        const params: Record<string, number | string> = { limit, offset };
        if (status) params.status = status;
        if (transaction_type) params.transaction_type = transaction_type;
        return { url: "/transactions", params };
      },
      providesTags: ["Transactions"],
    }),
    createTopupCheckout: builder.mutation<
      CheckoutResponse,
      TopupCheckoutRequest
    >({
      query: (body) => ({
        url: "/checkout/topup",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Balance", "Transactions"],
    }),
    createPolarCheckout: builder.mutation<
      CheckoutResponse,
      TopupCheckoutRequest
    >({
      query: (body) => ({
        url: "/polar/checkout",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Balance", "Transactions"],
    }),
    getSePayTopupInfo: builder.query<SePayTopupInfoResponse, void>({
      query: () => "/sepay/topup-info",
      providesTags: ["Balance"],
    }),
  }),
});

export const {
  useGetModelsQuery,
  useLazyGetModelsQuery,
  useGetBalanceQuery,
  useLazyGetBalanceQuery,
  useGetTransactionsQuery,
  useLazyGetTransactionsQuery,
  useCreateTopupCheckoutMutation,
  useCreatePolarCheckoutMutation,
  useGetSePayTopupInfoQuery,
  useLazyGetSePayTopupInfoQuery,
} = billingApiSlice;

