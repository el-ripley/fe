import { configureStore } from "@reduxjs/toolkit";
import { setupListeners } from "@reduxjs/toolkit/query";

import {
  authApiSlice,
  commentsApiSlice,
  messagesApiSlice,
  openaiConversationsApiSlice,
  userApiKeysApiSlice,
  billingApiSlice,
  userFilesApiSlice,
  facebookSyncApiSlice,
  commentsSyncApiSlice,
  postsSyncApiSlice,
  postsApiSlice,
  fullSyncApiSlice,
  asyncSyncApiSlice,
  suggestResponseApiSlice,
  usersApiSlice,
  escalationsApiSlice,
  notificationsApiSlice,
} from "./api";
import {
  commentsReducer,
  conversationsReducer,
  authReducer,
  dashboardUIReducer,
  openaiConversationsReducer,
  openaiContextInfoReducer,
  agentRunsReducer,
  notificationsReducer,
} from "./slice";

export const store = configureStore({
  reducer: {
    // Redux state slices
    auth: authReducer,
    conversations: conversationsReducer,
    comments: commentsReducer,
    dashboardUI: dashboardUIReducer,
    openaiConversations: openaiConversationsReducer,
    openaiContextInfo: openaiContextInfoReducer,
    agentRuns: agentRunsReducer,
    notifications: notificationsReducer,

    // RTK Query API slices
    [authApiSlice.reducerPath]: authApiSlice.reducer,
    [commentsApiSlice.reducerPath]: commentsApiSlice.reducer,
    [messagesApiSlice.reducerPath]: messagesApiSlice.reducer,
    [openaiConversationsApiSlice.reducerPath]:
      openaiConversationsApiSlice.reducer,
    [userFilesApiSlice.reducerPath]: userFilesApiSlice.reducer,
    [userApiKeysApiSlice.reducerPath]: userApiKeysApiSlice.reducer,
    [billingApiSlice.reducerPath]: billingApiSlice.reducer,
    [facebookSyncApiSlice.reducerPath]: facebookSyncApiSlice.reducer,
    [commentsSyncApiSlice.reducerPath]: commentsSyncApiSlice.reducer,
    [postsSyncApiSlice.reducerPath]: postsSyncApiSlice.reducer,
    [postsApiSlice.reducerPath]: postsApiSlice.reducer,
    [fullSyncApiSlice.reducerPath]: fullSyncApiSlice.reducer,
    [asyncSyncApiSlice.reducerPath]: asyncSyncApiSlice.reducer,
    [suggestResponseApiSlice.reducerPath]: suggestResponseApiSlice.reducer,
    [usersApiSlice.reducerPath]: usersApiSlice.reducer,
    [escalationsApiSlice.reducerPath]: escalationsApiSlice.reducer,
    [notificationsApiSlice.reducerPath]: notificationsApiSlice.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware()
      .concat(authApiSlice.middleware)
      .concat(commentsApiSlice.middleware)
      .concat(messagesApiSlice.middleware)
      .concat(openaiConversationsApiSlice.middleware)
      .concat(userFilesApiSlice.middleware)
      .concat(userApiKeysApiSlice.middleware)
      .concat(billingApiSlice.middleware)
      .concat(facebookSyncApiSlice.middleware)
      .concat(commentsSyncApiSlice.middleware)
      .concat(postsSyncApiSlice.middleware)
      .concat(postsApiSlice.middleware)
      .concat(fullSyncApiSlice.middleware)
      .concat(asyncSyncApiSlice.middleware)
      .concat(suggestResponseApiSlice.middleware)
      .concat(usersApiSlice.middleware)
      .concat(escalationsApiSlice.middleware)
      .concat(notificationsApiSlice.middleware),
});

// Setup listeners for refetchOnFocus/refetchOnReconnect
setupListeners(store.dispatch);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
