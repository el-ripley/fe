"use client";

import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { OpenAIContextInfoState } from "@/types/store/openaiContextInfo.store";

const initialState: OpenAIContextInfoState = {
  contextsByKey: {},
};

/**
 * Generate cache key from conversationId and branchId
 */
export const getContextKey = (conversationId: string, branchId: string): string => {
  return `${conversationId}_${branchId}`;
};

export const openaiContextInfoSlice = createSlice({
  name: "openaiContextInfo",
  initialState,
  reducers: {
    /**
     * Set context data for a specific conversation+branch
     */
    setContextData: (
      state,
      action: PayloadAction<{
        conversationId: string;
        branchId: string;
        tokens: number;
        context: unknown;
      }>
    ) => {
      const { conversationId, branchId, tokens, context } = action.payload;
      const key = getContextKey(conversationId, branchId);
      
      state.contextsByKey[key] = {
        tokens,
        context,
        lastUpdated: Date.now(),
        isLoading: false,
        error: null,
      };
    },

    /**
     * Set loading state for a specific conversation+branch
     */
    setContextLoading: (
      state,
      action: PayloadAction<{
        conversationId: string;
        branchId: string;
        isLoading: boolean;
      }>
    ) => {
      const { conversationId, branchId, isLoading } = action.payload;
      const key = getContextKey(conversationId, branchId);
      
      if (!state.contextsByKey[key]) {
        state.contextsByKey[key] = {
          tokens: 0,
          context: null,
          lastUpdated: 0,
          isLoading,
          error: null,
        };
      } else {
        state.contextsByKey[key].isLoading = isLoading;
      }
    },

    /**
     * Set error state for a specific conversation+branch
     */
    setContextError: (
      state,
      action: PayloadAction<{
        conversationId: string;
        branchId: string;
        error: string | null;
      }>
    ) => {
      const { conversationId, branchId, error } = action.payload;
      const key = getContextKey(conversationId, branchId);
      
      if (!state.contextsByKey[key]) {
        state.contextsByKey[key] = {
          tokens: 0,
          context: null,
          lastUpdated: 0,
          isLoading: false,
          error,
        };
      } else {
        state.contextsByKey[key].error = error;
        state.contextsByKey[key].isLoading = false;
      }
    },

    /**
     * Clear all context data
     */
    clearAllContexts: (state) => {
      state.contextsByKey = {};
    },
  },
});

export const {
  setContextData,
  setContextLoading,
  setContextError,
  clearAllContexts,
} = openaiContextInfoSlice.actions;

export const openaiContextInfoReducer = openaiContextInfoSlice.reducer;

