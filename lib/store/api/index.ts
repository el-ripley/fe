// export api slice
export { authApiSlice } from "./authApiSlice";
export { commentsApiSlice } from "./commentsApiSlice";
export { messagesApiSlice } from "./messagesApiSlice";
export { openaiConversationsApiSlice } from "./openaiConversationsApiSlice";
export { userFilesApiSlice } from "./userFilesApiSlice";
export { userApiKeysApiSlice } from "./userApiKeysApiSlice";
export { billingApiSlice } from "./billingApiSlice";
export { facebookSyncApiSlice } from "./facebookSyncApiSlice";
export { commentsSyncApiSlice } from "./commentsSyncApiSlice";
export { postsSyncApiSlice } from "./postsSyncApiSlice";
export { postsApiSlice } from "./postsApiSlice";
export { fullSyncApiSlice } from "./fullSyncApiSlice";
export { asyncSyncApiSlice } from "./asyncSyncApiSlice";
export { suggestResponseApiSlice } from "./suggestResponseApiSlice";
export { usersApiSlice } from "./usersApiSlice";
export { escalationsApiSlice } from "./escalationsApiSlice";
export { notificationsApiSlice } from "./notificationsApiSlice";

// ====== AUTH API HOOKS ======
export {
  useGetCurrentUserQuery,
  useLogoutMutation,
  useLazyGetCurrentUserQuery,
} from "./authApiSlice";

// ====== COMMENTS API HOOKS ======
export {
  useGetRootCommentsQuery,
  useLazyGetRootCommentsQuery,
  useGetCommentThreadQuery,
  useLazyGetCommentThreadQuery,
  useMarkCommentAsReadMutation,
  useInteractWithCommentMutation,
  useSendMessageToCommenterMutation,
  useGetCommentThreadAgentBlockQuery,
  useLazyGetCommentThreadAgentBlockQuery,
  useUpsertCommentThreadAgentBlockMutation,
} from "./commentsApiSlice";

// ====== MESSAGES API HOOKS ======
export {
  useGetConversationsQuery,
  useLazyGetConversationsQuery,
  useGetConversationMessagesQuery,
  useLazyGetConversationMessagesQuery,
  useMarkConversationAsReadMutation,
  useSendMessageMutation,
  useGetConversationAgentBlockQuery,
  useLazyGetConversationAgentBlockQuery,
  useUpsertConversationAgentBlockMutation,
} from "./messagesApiSlice";

// ====== OPENAI CONVERSATIONS API HOOKS ======
export {
  useGetOpenAIConversationsQuery,
  useLazyGetOpenAIConversationsQuery,
  useGetOpenAIConversationDetailQuery,
  useLazyGetOpenAIConversationDetailQuery,
  useCreateOpenAIConversationMutation,
  useUpdateOpenAIConversationMutation,
  useUpdateConversationSettingsMutation,
  useGetOpenAIBranchesQuery,
  useLazyGetOpenAIBranchesQuery,
  useUpdateBranchNameMutation,
  useGetOpenAIConversationMessagesQuery,
  useLazyGetOpenAIConversationMessagesQuery,
} from "./openaiConversationsApiSlice";

// ====== USER FILES API HOOKS ======
export {
  useUploadFilesMutation,
  useUpdateMediaDescriptionMutation,
  useListMediaQuery,
  useLazyListMediaQuery,
  useDeleteMediaMutation,
} from "./userFilesApiSlice";

// ====== USER CONVERSATION SETTINGS API HOOKS ======
export {
  useGetConversationSettingsQuery,
  useUpdateUserConversationSettingsMutation,
} from "./userApiKeysApiSlice";

// ====== BILLING API HOOKS ======
export {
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
} from "./billingApiSlice";

// ====== FACEBOOK INBOX SYNC HOOKS ======
export {
  useGetMyFacebookPagesQuery,
  useGetInboxSyncStatusQuery,
  useLazyGetInboxSyncStatusQuery,
  useGetPageScopeUsersByPagesQuery,
  useLazyGetPageScopeUsersByPagesQuery,
} from "./facebookSyncApiSlice";

// ====== FACEBOOK POSTS SYNC HOOKS ======
export {
  useGetPostsSyncStatusQuery,
  useLazyGetPostsSyncStatusQuery,
} from "./postsSyncApiSlice";

// ====== FACEBOOK POSTS HOOKS ======
export {
  useListPostsQuery,
  useLazyListPostsQuery,
  useGetPostDetailQuery,
  useLazyGetPostDetailQuery,
} from "./postsApiSlice";

// ====== FACEBOOK COMMENTS SYNC HOOKS ======
export {
  useGetPostCommentSyncStatusQuery,
  useLazyGetPostCommentSyncStatusQuery,
} from "./commentsSyncApiSlice";

// ====== FACEBOOK FULL SYNC HOOKS ======
export {
  useGetFullSyncStatusQuery,
  useLazyGetFullSyncStatusQuery,
} from "./fullSyncApiSlice";

// ====== FACEBOOK ASYNC SYNC HOOKS ======
export {
  useEnqueueFullSyncMutation,
  useEnqueuePostsSyncMutation,
  useEnqueueCommentsSyncMutation,
  useEnqueueInboxSyncMutation,
  useGetJobStatusQuery,
  useLazyGetJobStatusQuery,
  useListJobsQuery,
  useCancelJobMutation,
} from "./asyncSyncApiSlice";

// ====== USERS API HOOKS (current user memory) ======
export {
  useGetCurrentUserMemoryQuery,
  useLazyGetCurrentUserMemoryQuery,
  useDeleteCurrentUserMemoryMutation,
} from "./usersApiSlice";

// ====== ESCALATIONS API HOOKS ======
export {
  useListEscalationsQuery,
  useLazyListEscalationsQuery,
  useGetEscalationDetailQuery,
  useLazyGetEscalationDetailQuery,
  useUpdateEscalationMutation,
  useAddEscalationMessageMutation,
} from "./escalationsApiSlice";

// ====== NOTIFICATIONS API HOOKS ======
export {
  useGetNotificationsQuery,
  useLazyGetNotificationsQuery,
  useGetUnreadCountQuery,
  useLazyGetUnreadCountQuery,
  useMarkNotificationReadMutation,
  useMarkAllReadMutation,
} from "./notificationsApiSlice";

// ====== SUGGEST RESPONSE API HOOKS ======
export {
  useGetAgentSettingsQuery,
  useLazyGetAgentSettingsQuery,
  useUpdateAgentSettingsMutation,
  useGetPageAdminConfigQuery,
  useLazyGetPageAdminConfigQuery,
  useUpdatePageAdminConfigMutation,
  useGetPageMemoryQuery,
  useLazyGetPageMemoryQuery,
  useGetUserMemoryQuery,
  useLazyGetUserMemoryQuery,
  useGetAssignedPlaybooksQuery,
  useLazyGetAssignedPlaybooksQuery,
  useGenerateSuggestionsMutation,
  useUpdateSuggestResponseHistoryMutation,
  useGetSuggestResponseHistoryListQuery,
  useLazyGetSuggestResponseHistoryListQuery,
  useGetSuggestResponseHistoryMessagesQuery,
  useLazyGetSuggestResponseHistoryMessagesQuery,
} from "./suggestResponseApiSlice";
