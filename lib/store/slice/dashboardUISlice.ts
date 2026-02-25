import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type {
  FunctionCallMessageItem,
  FunctionCallOutputMessageItem,
} from "@/types/api/suggest-response.api";

export interface SuggestResponseReasoningBlock {
  msg_id: string;
  content: string;
  status: "streaming" | "completed";
}

export interface SuggestResponseToolCallItem {
  call_id: string;
  tool_name: string;
  msg_item: FunctionCallMessageItem;
  result: FunctionCallOutputMessageItem | null;
  status: "pending" | "completed";
}

export interface SuggestResponseIteration {
  iteration_index: number;
  /** Step that this iteration belongs to: 'playbook_retrieval' | 'response_generation'. */
  step?: string | null;
  status: "in_progress" | "completed";
  reasoning_blocks: SuggestResponseReasoningBlock[];
  tool_calls: SuggestResponseToolCallItem[];
}

export interface SuggestResponseRunState {
  run_id: string | null;
  /** Current agent step: 'playbook_retrieval' | 'response_generation'. */
  current_step: string | null;
  current_iteration: number;
  iterations: SuggestResponseIteration[];
  error: string | null;
  error_code?: string;
}

export interface DraftState {
  text: string;
  image_urls: string[];
  video_urls: string[];
  isGeneratingSuggestions?: boolean; // Loading state for suggest response
}

export interface DashboardUIState {
  selectedItemId: string | null;
  selectedItemType: 'conversation' | 'comment' | null;
  viewMode: 'list' | 'detail';
  searchQuery: string;
  feedFilter: 'all' | 'comments' | 'inbox'; // Filter for feed: all, comments only, or inbox (conversations) only
  // Draft messages per conversation/comment
  draftMessages: Record<string, DraftState>; // key: conversationId/commentId, value: draft state
  // Selected comment for reply - key: rootCommentId, value: commentId to reply to
  selectedCommentIdForReply: Record<string, string | null>;
  // Pending suggest response requests: track by conversation type and Facebook ID
  // Structure: { [conversationType]: { [facebookId]: { timestamp, uuid } } }
  pendingSuggestRequests: Record<'messages' | 'comments', Record<string, { timestamp: number; uuid?: string }>>;
  // Suggestions cache: store suggestions by Facebook ID with history_id
  // Structure: { [conversationType]: { [facebookId]: { history_id: string; suggestions: SuggestionItem[] } } }
  suggestionsCache: Record<'messages' | 'comments', Record<string, { history_id: string; suggestions: Array<{ message: string; image_urls?: string[] | null; video_url?: string | null; attachment_url?: string | null; reply_to_message_id?: string | null }> }>>;
  // Thinking state for suggest response: track thinking content and status (deprecated, use suggestResponseState)
  suggestResponseThinking: Record<'messages' | 'comments', Record<string, { content: string; status: 'idle' | 'streaming' | 'completed' }>>;
  // Multi-iteration suggest response state: run_id, iterations with reasoning blocks and tool calls
  suggestResponseState: Record<'messages' | 'comments', Record<string, SuggestResponseRunState>>;
  // Skipped suggest state: when API returns skipped, cache fingerprint (lastMessageId/lastCommentId)
  // to avoid re-triggering auto-suggest when switching back to same conversation state
  // Structure: { [conversationType]: { [facebookId]: fingerprint } }
  skippedSuggestFingerprints: Record<'messages' | 'comments', Record<string, string>>;
  // Mobile: agent chat window full-screen overlay open/closed
  isAgentWindowOpenOnMobile: boolean;
}

const initialState: DashboardUIState = {
  selectedItemId: null,
  selectedItemType: null,
  viewMode: 'list',
  searchQuery: '',
  feedFilter: 'all',
  draftMessages: {},
  selectedCommentIdForReply: {},
  pendingSuggestRequests: {
    messages: {},
    comments: {},
  },
  suggestionsCache: {
    messages: {},
    comments: {},
  },
  suggestResponseThinking: {
    messages: {},
    comments: {},
  },
  suggestResponseState: {
    messages: {},
    comments: {},
  },
  skippedSuggestFingerprints: {
    messages: {},
    comments: {},
  },
  isAgentWindowOpenOnMobile: false,
};

export const dashboardUISlice = createSlice({
  name: 'dashboardUI',
  initialState,
  reducers: {
    setSelectedItem: (
      state, 
      action: PayloadAction<{ id: string; type: 'conversation' | 'comment' }>
    ) => {
      state.selectedItemId = action.payload.id;
      state.selectedItemType = action.payload.type;
      state.viewMode = 'detail';
    },
    setViewMode: (state, action: PayloadAction<'list' | 'detail'>) => {
      state.viewMode = action.payload;
    },
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    setFeedFilter: (state, action: PayloadAction<'all' | 'comments' | 'inbox'>) => {
      state.feedFilter = action.payload;
    },
    updateDraft: (state, action: PayloadAction<{ id: string; text?: string; image_urls?: string[]; video_urls?: string[]; isGeneratingSuggestions?: boolean }>) => {
      const { id, text, image_urls, video_urls, isGeneratingSuggestions } = action.payload;
      if (!state.draftMessages[id]) {
        state.draftMessages[id] = { text: '', image_urls: [], video_urls: [], isGeneratingSuggestions: false };
      }
      if (text !== undefined) state.draftMessages[id].text = text;
      if (image_urls !== undefined) state.draftMessages[id].image_urls = image_urls;
      if (video_urls !== undefined) state.draftMessages[id].video_urls = video_urls;
      if (isGeneratingSuggestions !== undefined) state.draftMessages[id].isGeneratingSuggestions = isGeneratingSuggestions;
    },
    addDraftAttachments: (state, action: PayloadAction<{ id: string; image_urls?: string[]; video_urls?: string[] }>) => {
      const { id, image_urls, video_urls } = action.payload;
      if (!state.draftMessages[id]) {
        state.draftMessages[id] = { text: '', image_urls: [], video_urls: [], isGeneratingSuggestions: false };
      }
      if (image_urls) state.draftMessages[id].image_urls.push(...image_urls);
      if (video_urls) state.draftMessages[id].video_urls.push(...video_urls);
    },
    removeDraftAttachment: (state, action: PayloadAction<{ id: string; url: string; file_type: 'image' | 'video' }>) => {
      const { id, url, file_type } = action.payload;
      if (!state.draftMessages[id]) return;
      
      if (file_type === 'image') {
        state.draftMessages[id].image_urls = state.draftMessages[id].image_urls.filter(u => u !== url);
      } else if (file_type === 'video') {
        state.draftMessages[id].video_urls = state.draftMessages[id].video_urls.filter(u => u !== url);
      }
    },
    setSelectedCommentForReply: (state, action: PayloadAction<{ rootCommentId: string; commentId: string }>) => {
      const { rootCommentId, commentId } = action.payload;
      state.selectedCommentIdForReply[rootCommentId] = commentId;
    },
    clearSelectedCommentForReply: (state, action: PayloadAction<{ rootCommentId: string }>) => {
      const { rootCommentId } = action.payload;
      state.selectedCommentIdForReply[rootCommentId] = null;
    },
    clearSelectedItem: (state) => {
      state.selectedItemId = null;
      state.selectedItemType = null;
      state.viewMode = 'list';
    },
    setGeneratingSuggestions: (state, action: PayloadAction<{ id: string; isGenerating: boolean }>) => {
      const { id, isGenerating } = action.payload;
      if (!state.draftMessages[id]) {
        state.draftMessages[id] = { text: '', image_urls: [], video_urls: [], isGeneratingSuggestions: false };
      }
      state.draftMessages[id].isGeneratingSuggestions = isGenerating;
    },
    // Track pending suggest response requests
    addPendingSuggestRequest: (state, action: PayloadAction<{ conversationType: 'messages' | 'comments'; facebookId: string; uuid?: string }>) => {
      const { conversationType, facebookId, uuid } = action.payload;
      state.pendingSuggestRequests[conversationType][facebookId] = {
        timestamp: Date.now(),
        uuid,
      };
      // Set loading state for this conversation
      if (!state.draftMessages[facebookId]) {
        state.draftMessages[facebookId] = { text: '', image_urls: [], video_urls: [], isGeneratingSuggestions: false };
      }
      state.draftMessages[facebookId].isGeneratingSuggestions = true;
      // Clear previous thinking state and run state
      delete state.suggestResponseThinking[conversationType][facebookId];
      delete state.suggestResponseState[conversationType][facebookId];
    },
    // Remove pending request and update state when completed
    completePendingSuggestRequest: (state, action: PayloadAction<{ conversationType: 'messages' | 'comments'; uuid: string; history_id: string; suggestions: Array<{ message: string; image_urls?: string[] | null; video_url?: string | null; attachment_url?: string | null; reply_to_message_id?: string | null }> }>) => {
      const { conversationType, uuid, history_id, suggestions } = action.payload;
      // Find Facebook ID by UUID
      const requests = state.pendingSuggestRequests[conversationType];
      let facebookId: string | null = null;
      for (const [id, request] of Object.entries(requests)) {
        if (request.uuid === uuid) {
          facebookId = id;
          break;
        }
      }
      
      if (facebookId) {
        delete state.pendingSuggestRequests[conversationType][facebookId];
        state.suggestionsCache[conversationType][facebookId] = {
          history_id,
          suggestions,
        };
        if (state.draftMessages[facebookId]) {
          state.draftMessages[facebookId].isGeneratingSuggestions = false;
        }
        if (state.suggestResponseThinking[conversationType][facebookId]) {
          state.suggestResponseThinking[conversationType][facebookId].status = "completed";
        }
        delete state.suggestResponseState[conversationType][facebookId];
      }
    },
    // Handle error for pending request
    errorPendingSuggestRequest: (state, action: PayloadAction<{ conversationType: 'messages' | 'comments'; uuid: string }>) => {
      const { conversationType, uuid } = action.payload;
      // Find Facebook ID by UUID
      const requests = state.pendingSuggestRequests[conversationType];
      let facebookId: string | null = null;
      for (const [id, request] of Object.entries(requests)) {
        if (request.uuid === uuid) {
          facebookId = id;
          break;
        }
      }
      
      if (facebookId) {
        delete state.pendingSuggestRequests[conversationType][facebookId];
        if (state.draftMessages[facebookId]) {
          state.draftMessages[facebookId].isGeneratingSuggestions = false;
        }
        delete state.suggestResponseThinking[conversationType][facebookId];
        delete state.suggestResponseState[conversationType][facebookId];
      }
    },
    // Clear suggestions cache for a conversation
    clearSuggestionsCache: (state, action: PayloadAction<{ conversationType: 'messages' | 'comments'; facebookId: string }>) => {
      const { conversationType, facebookId } = action.payload;
      delete state.suggestionsCache[conversationType][facebookId];
      delete state.suggestResponseThinking[conversationType][facebookId];
      delete state.suggestResponseState[conversationType][facebookId];
    },
    // Clear pending request by Facebook ID (for API errors before UUID is available)
    clearPendingSuggestRequestByFacebookId: (state, action: PayloadAction<{ conversationType: 'messages' | 'comments'; facebookId: string }>) => {
      const { conversationType, facebookId } = action.payload;
      delete state.pendingSuggestRequests[conversationType][facebookId];
      if (state.draftMessages[facebookId]) {
        state.draftMessages[facebookId].isGeneratingSuggestions = false;
      }
      delete state.suggestResponseThinking[conversationType][facebookId];
      delete state.suggestResponseState[conversationType][facebookId];
    },
    // Update thinking state for suggest response
    updateSuggestResponseThinking: (state, action: PayloadAction<{ conversationType: 'messages' | 'comments'; facebookId: string; content?: string; status?: 'idle' | 'streaming' | 'completed' }>) => {
      const { conversationType, facebookId, content, status } = action.payload;
      
      if (!state.suggestResponseThinking[conversationType][facebookId]) {
        state.suggestResponseThinking[conversationType][facebookId] = { content: '', status: 'idle' };
      }
      
      const currentState = state.suggestResponseThinking[conversationType][facebookId];
      
      // Update status first if provided
      if (status !== undefined) {
        currentState.status = status;
      }
      
      // Update content
      if (content !== undefined) {
        // If current status is streaming or new status is streaming, append delta
        // Otherwise, set content directly
        if (currentState.status === 'streaming' || status === 'streaming') {
          // Append delta content
          currentState.content += content;
        } else {
          // Set content directly
          currentState.content = content;
        }
      }
    },
    // Clear thinking state for suggest response
    clearSuggestResponseThinking: (state, action: PayloadAction<{ conversationType: 'messages' | 'comments'; facebookId: string }>) => {
      const { conversationType, facebookId } = action.payload;
      delete state.suggestResponseThinking[conversationType][facebookId];
    },
    // === New suggest response multi-iteration actions ===
    initializeSuggestRun: (state, action: PayloadAction<{ conversationType: 'messages' | 'comments'; facebookId: string; run_id: string }>) => {
      const { conversationType, facebookId, run_id } = action.payload;
      state.suggestResponseState[conversationType][facebookId] = {
        run_id,
        current_step: null,
        current_iteration: 0,
        iterations: [],
        error: null,
      };
    },
    setSuggestResponseStep: (state, action: PayloadAction<{ conversationType: 'messages' | 'comments'; facebookId: string; run_id: string; step: string }>) => {
      const { conversationType, facebookId, run_id, step } = action.payload;
      const runState = state.suggestResponseState[conversationType][facebookId];
      if (runState && runState.run_id === run_id) {
        runState.current_step = step;
      }
    },
    startIteration: (state, action: PayloadAction<{ conversationType: 'messages' | 'comments'; facebookId: string; run_id: string; iteration_index: number; step?: string }>) => {
      const { conversationType, facebookId, run_id, iteration_index, step } = action.payload;
      const runState = state.suggestResponseState[conversationType][facebookId];
      if (!runState || runState.run_id !== run_id) return;
      runState.current_iteration = iteration_index;
      const stepValue = step ?? runState.current_step ?? null;
      runState.iterations.push({
        iteration_index,
        step: stepValue,
        status: "in_progress",
        reasoning_blocks: [],
        tool_calls: [],
      });
    },
    startReasoningBlock: (state, action: PayloadAction<{ conversationType: 'messages' | 'comments'; facebookId: string; run_id: string; iteration_index: number; msg_id: string; step?: string }>) => {
      const { conversationType, facebookId, run_id, iteration_index, msg_id, step } = action.payload;
      const runState = state.suggestResponseState[conversationType][facebookId];
      if (!runState || runState.run_id !== run_id) return;
      const iteration = runState.iterations.find(
        (i) => i.iteration_index === iteration_index && (step == null || i.step === step),
      );
      if (!iteration) return;
      iteration.reasoning_blocks.push({ msg_id, content: "", status: "streaming" });
    },
    appendReasoningDelta: (state, action: PayloadAction<{ conversationType: 'messages' | 'comments'; facebookId: string; msg_id: string; delta: string }>) => {
      const { conversationType, facebookId, msg_id, delta } = action.payload;
      const runState = state.suggestResponseState[conversationType][facebookId];
      if (!runState) return;
      for (const iteration of runState.iterations) {
        const block = iteration.reasoning_blocks.find((b) => b.msg_id === msg_id);
        if (block) {
          block.content += delta;
          return;
        }
      }
    },
    completeReasoningBlock: (state, action: PayloadAction<{ conversationType: 'messages' | 'comments'; facebookId: string; msg_id: string; content?: string }>) => {
      const { conversationType, facebookId, msg_id, content } = action.payload;
      const runState = state.suggestResponseState[conversationType][facebookId];
      if (!runState) return;
      for (const iteration of runState.iterations) {
        const block = iteration.reasoning_blocks.find((b) => b.msg_id === msg_id);
        if (block) {
          block.status = "completed";
          if (content !== undefined) block.content = content;
          return;
        }
      }
    },
    addToolCall: (state, action: PayloadAction<{ conversationType: 'messages' | 'comments'; facebookId: string; run_id: string; iteration_index: number; msg_item: FunctionCallMessageItem; step?: string }>) => {
      const { conversationType, facebookId, run_id, iteration_index, msg_item, step } = action.payload;
      const runState = state.suggestResponseState[conversationType][facebookId];
      if (!runState || runState.run_id !== run_id) return;
      const iteration = runState.iterations.find(
        (i) => i.iteration_index === iteration_index && (step == null || i.step === step),
      );
      if (!iteration) return;
      iteration.tool_calls.push({
        call_id: msg_item.call_id,
        tool_name: msg_item.function_name,
        msg_item,
        result: null,
        status: "pending",
      });
    },
    updateToolResult: (state, action: PayloadAction<{ conversationType: 'messages' | 'comments'; facebookId: string; run_id: string; iteration_index: number; msg_item: FunctionCallOutputMessageItem; step?: string }>) => {
      const { conversationType, facebookId, run_id, iteration_index, msg_item, step } = action.payload;
      const runState = state.suggestResponseState[conversationType][facebookId];
      if (!runState || runState.run_id !== run_id) return;
      const iteration = runState.iterations.find(
        (i) => i.iteration_index === iteration_index && (step == null || i.step === step),
      );
      if (!iteration) return;
      const toolCall = iteration.tool_calls.find((t) => t.call_id === msg_item.call_id);
      if (toolCall) {
        toolCall.result = msg_item;
        toolCall.status = "completed";
      }
    },
    completeIteration: (state, action: PayloadAction<{ conversationType: 'messages' | 'comments'; facebookId: string; run_id: string; iteration_index: number; has_more: boolean; step?: string }>) => {
      const { conversationType, facebookId, run_id, iteration_index, step } = action.payload;
      const runState = state.suggestResponseState[conversationType][facebookId];
      if (!runState || runState.run_id !== run_id) return;
      const iteration = runState.iterations.find(
        (i) => i.iteration_index === iteration_index && (step == null || i.step === step),
      );
      if (iteration) {
        iteration.status = "completed";
        for (const tc of iteration.tool_calls) {
          if (tc.status === "pending") tc.status = "completed";
        }
        for (const rb of iteration.reasoning_blocks) {
          if (rb.status === "streaming") rb.status = "completed";
        }
      }
    },
    completeSuggestRun: (state, action: PayloadAction<{ conversationType: 'messages' | 'comments'; uuid: string; history_id: string; suggestions: Array<{ message: string; image_urls?: string[] | null; video_url?: string | null; attachment_url?: string | null; reply_to_message_id?: string | null }> }>) => {
      const { conversationType, uuid, history_id, suggestions } = action.payload;
      const requests = state.pendingSuggestRequests[conversationType];
      let facebookId: string | null = null;
      for (const [id, request] of Object.entries(requests)) {
        if (request.uuid === uuid) {
          facebookId = id;
          break;
        }
      }
      if (facebookId) {
        delete state.pendingSuggestRequests[conversationType][facebookId];
        state.suggestionsCache[conversationType][facebookId] = { history_id, suggestions };
        if (state.draftMessages[facebookId]) {
          state.draftMessages[facebookId].isGeneratingSuggestions = false;
        }
        const runState = state.suggestResponseState[conversationType][facebookId];
        if (runState) {
          for (const iteration of runState.iterations) {
            if (iteration.status !== "completed") iteration.status = "completed";
            for (const tc of iteration.tool_calls) {
              if (tc.status === "pending") tc.status = "completed";
            }
            for (const rb of iteration.reasoning_blocks) {
              if (rb.status === "streaming") rb.status = "completed";
            }
          }
        }
      }
    },
    errorSuggestRun: (state, action: PayloadAction<{ conversationType: 'messages' | 'comments'; uuid: string; run_id: string; error: string; code?: string }>) => {
      const { conversationType, uuid, run_id, error, code } = action.payload;
      const requests = state.pendingSuggestRequests[conversationType];
      let facebookId: string | null = null;
      for (const [id, request] of Object.entries(requests)) {
        if (request.uuid === uuid) {
          facebookId = id;
          break;
        }
      }
      if (!facebookId && state.suggestResponseState[conversationType][uuid]) {
        facebookId = uuid;
      }
      if (!facebookId) {
        for (const [id, runState] of Object.entries(state.suggestResponseState[conversationType])) {
          if (runState.run_id === run_id) {
            facebookId = id;
            break;
          }
        }
      }
      if (facebookId) {
        delete state.pendingSuggestRequests[conversationType][facebookId];
        if (state.draftMessages[facebookId]) {
          state.draftMessages[facebookId].isGeneratingSuggestions = false;
        }
        const runState = state.suggestResponseState[conversationType][facebookId];
        if (runState) {
          runState.error = error;
          runState.error_code = code;
          for (const iteration of runState.iterations) {
            if (iteration.status !== "completed") iteration.status = "completed";
            for (const tc of iteration.tool_calls) {
              if (tc.status === "pending") tc.status = "completed";
            }
            for (const rb of iteration.reasoning_blocks) {
              if (rb.status === "streaming") rb.status = "completed";
            }
          }
        }
      }
    },
    // Cache fingerprint when suggest response API returns skipped - avoid re-trigger when same state
    setSkippedSuggestFingerprint: (state, action: PayloadAction<{ conversationType: 'messages' | 'comments'; facebookId: string; fingerprint: string }>) => {
      const { conversationType, facebookId, fingerprint } = action.payload;
      state.skippedSuggestFingerprints[conversationType][facebookId] = fingerprint;
    },
    openAgentWindowOnMobile: (state) => {
      state.isAgentWindowOpenOnMobile = true;
    },
    closeAgentWindowOnMobile: (state) => {
      state.isAgentWindowOpenOnMobile = false;
    },
  },
});

export const {
  setSelectedItem,
  setViewMode,
  setSearchQuery,
  setFeedFilter,
  updateDraft,
  addDraftAttachments,
  removeDraftAttachment,
  setSelectedCommentForReply,
  clearSelectedCommentForReply,
  clearSelectedItem,
  setGeneratingSuggestions,
  addPendingSuggestRequest,
  completePendingSuggestRequest,
  errorPendingSuggestRequest,
  clearSuggestionsCache,
  clearPendingSuggestRequestByFacebookId,
  updateSuggestResponseThinking,
  clearSuggestResponseThinking,
  initializeSuggestRun,
  setSuggestResponseStep,
  startIteration,
  startReasoningBlock,
  appendReasoningDelta,
  completeReasoningBlock,
  addToolCall,
  updateToolResult,
  completeIteration,
  completeSuggestRun,
  errorSuggestRun,
  setSkippedSuggestFingerprint,
  openAgentWindowOnMobile,
  closeAgentWindowOnMobile,
} = dashboardUISlice.actions;

export default dashboardUISlice.reducer;
