import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSocket } from "./useSocket";
import {
  addPendingSuggestRequest,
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
  updateSuggestResponseThinking,
  errorPendingSuggestRequest,
} from "@/lib/store/slice/dashboardUISlice";
import { customToast } from "@/lib/utils/toast";
import type { RootState } from "@/lib/store/store";
import type {
  SuggestResponseEventPayload,
  FunctionCallMessageItem,
  FunctionCallOutputMessageItem,
} from "@/types/api/suggest-response.api";

/**
 * Global socket listener for suggest response events.
 * Handles events for all conversations, not just the currently selected one.
 * This ensures loading state persists when switching conversations.
 *
 * Backend emits a single event "suggest_response.event" with different event_name values.
 * New event structure: run.started, iteration.started, reasoning.started/delta/done,
 * tool_call.started, tool_result, iteration.done, run.completed, run.error
 */
export const useSuggestResponseGlobalEvents = (): void => {
  const { socket } = useSocket();
  const dispatch = useDispatch();
  const pendingRequests = useSelector(
    (state: RootState) => state.dashboardUI.pendingSuggestRequests,
  );
  const suggestResponseState = useSelector(
    (state: RootState) => state.dashboardUI.suggestResponseState,
  );

  // Refs so the socket handler always sees latest state without re-registering the listener.
  // Putting pendingRequests/suggestResponseState in the effect deps caused infinite update loop:
  // event → dispatch → state change → effect re-runs → cleanup + re-subscribe → repeat.
  const pendingRequestsRef = useRef(pendingRequests);
  const suggestResponseStateRef = useRef(suggestResponseState);
  pendingRequestsRef.current = pendingRequests;
  suggestResponseStateRef.current = suggestResponseState;

  // Batch reasoning.delta to avoid "Maximum update depth exceeded" when 2+ AI runs stream many deltas.
  const REASONING_KEY_SEP = "\u0000";
  const reasoningDeltaBufferRef = useRef<Map<string, string>>(new Map());
  const reasoningFlushScheduledRef = useRef(false);

  useEffect(() => {
    if (!socket) return;

    const flushReasoningDeltas = () => {
      const buffer = reasoningDeltaBufferRef.current;
      if (buffer.size === 0) {
        reasoningFlushScheduledRef.current = false;
        return;
      }
      for (const [key, delta] of buffer.entries()) {
        const parts = key.split(REASONING_KEY_SEP);
        if (parts.length < 3) continue;
        const [conversationType, facebookId, msg_id] = parts;
        dispatch(
          appendReasoningDelta({
            conversationType: conversationType as "messages" | "comments",
            facebookId,
            msg_id,
            delta,
          }),
        );
      }
      buffer.clear();
      reasoningFlushScheduledRef.current = false;
    };

    const scheduleReasoningFlush = () => {
      if (reasoningFlushScheduledRef.current) return;
      reasoningFlushScheduledRef.current = true;
      requestAnimationFrame(flushReasoningDeltas);
    };

    const handleSuggestResponseEvent = (data: SuggestResponseEventPayload) => {
      const { conversation_type, conversation_id } = data;
      const event_name = data.event_name as string;

      // Find matching pending request / conversation by various strategies (read latest from refs)
      const requests = pendingRequestsRef.current[conversation_type] ?? {};
      const runStates = suggestResponseStateRef.current[conversation_type] ?? {};
      let matchedFacebookId: string | null = null;

      // Try to match by UUID (conversation_id) first
      for (const [facebookId, request] of Object.entries(requests)) {
        if (request.uuid === conversation_id) {
          matchedFacebookId = facebookId;
          break;
        }
      }

      // Try conversation_id as direct key
      if (!matchedFacebookId && requests[conversation_id]) {
        matchedFacebookId = conversation_id;
      }

      // For run.started: try to match by timestamp (user-triggered, UUID not yet known)
      if (!matchedFacebookId && event_name === "run.started") {
        const now = Date.now();
        let closestTimeDiff = Infinity;
        for (const [facebookId, request] of Object.entries(requests)) {
          const timeDiff = Math.abs(now - request.timestamp);
          if (timeDiff < 10000 && timeDiff < closestTimeDiff) {
            matchedFacebookId = facebookId;
            closestTimeDiff = timeDiff;
          }
        }
      }

      // Match by run_id (for events after run.started when we have existing run state)
      if (!matchedFacebookId && "run_id" in data && data.run_id) {
        const run_id = data.run_id as string;
        for (const [facebookId, runState] of Object.entries(runStates)) {
          if (runState?.run_id === run_id) {
            matchedFacebookId = facebookId;
            break;
          }
        }
      }

      // Webhook-triggered: no pending request from FE yet
      if (!matchedFacebookId) {
        matchedFacebookId = conversation_id;
        dispatch(
          addPendingSuggestRequest({
            conversationType: conversation_type,
            facebookId: conversation_id,
            uuid: conversation_id,
          }),
        );
      }

      // Handle new event types
      switch (event_name) {
        case "run.started": {
          const run_id = (data as { run_id: string }).run_id;
          if (matchedFacebookId && run_id) {
            dispatch(
              addPendingSuggestRequest({
                conversationType: conversation_type,
                facebookId: matchedFacebookId,
                uuid: conversation_id,
              }),
            );
            dispatch(
              initializeSuggestRun({
                conversationType: conversation_type,
                facebookId: matchedFacebookId,
                run_id,
              }),
            );
          }
          break;
        }

        case "step.started": {
          const { run_id, step } = data as { run_id: string; step: string };
          if (matchedFacebookId && run_id && step) {
            dispatch(
              setSuggestResponseStep({
                conversationType: conversation_type,
                facebookId: matchedFacebookId,
                run_id,
                step,
              }),
            );
          }
          break;
        }

        case "step.completed":
          // Optional: UI can use current_step until next step.started or run end
          break;

        case "iteration.started": {
          const { run_id, iteration_index, step } = data as {
            run_id: string;
            iteration_index: number;
            step?: string;
          };
          if (matchedFacebookId) {
            dispatch(
              startIteration({
                conversationType: conversation_type,
                facebookId: matchedFacebookId,
                run_id,
                iteration_index,
                step,
              }),
            );
          }
          break;
        }

        case "reasoning.started": {
          const { run_id, iteration_index, msg_id, step } = data as {
            run_id: string;
            iteration_index: number;
            msg_id: string;
            step?: string;
          };
          if (matchedFacebookId) {
            dispatch(
              startReasoningBlock({
                conversationType: conversation_type,
                facebookId: matchedFacebookId,
                run_id,
                iteration_index,
                msg_id,
                step,
              }),
            );
          }
          break;
        }

        case "reasoning.delta": {
          const { msg_id, delta } = data as { msg_id: string; delta: string };
          if (matchedFacebookId && delta) {
            const key = [conversation_type, matchedFacebookId, msg_id].join(
              REASONING_KEY_SEP,
            );
            const buffer = reasoningDeltaBufferRef.current;
            const existing = buffer.get(key) ?? "";
            buffer.set(key, existing + delta);
            scheduleReasoningFlush();
          }
          break;
        }

        case "reasoning.done": {
          const { msg_id, content } = data as { msg_id: string; content: string };
          if (matchedFacebookId) {
            const key = [conversation_type, matchedFacebookId, msg_id].join(
              REASONING_KEY_SEP,
            );
            const buffer = reasoningDeltaBufferRef.current;
            const pending = buffer.get(key);
            if (pending) {
              buffer.delete(key);
              dispatch(
                appendReasoningDelta({
                  conversationType: conversation_type,
                  facebookId: matchedFacebookId,
                  msg_id,
                  delta: pending,
                }),
              );
            }
            dispatch(
              completeReasoningBlock({
                conversationType: conversation_type,
                facebookId: matchedFacebookId,
                msg_id,
                content,
              }),
            );
          }
          break;
        }

        case "tool_call.started": {
          const { run_id, iteration_index, msg_item, step } = data as {
            run_id: string;
            iteration_index: number;
            msg_item: {
              id: string;
              call_id: string;
              function_name: string;
              function_arguments: Record<string, unknown>;
              type: "function_call";
              role: string;
              conversation_id: string;
              status: string;
              created_at: number;
              updated_at: number;
              step?: string | null;
            };
            step?: string;
          };
          if (matchedFacebookId && msg_item) {
            dispatch(
              addToolCall({
                conversationType: conversation_type,
                facebookId: matchedFacebookId,
                run_id,
                iteration_index,
                msg_item: msg_item as FunctionCallMessageItem,
                step,
              }),
            );
          }
          break;
        }

        case "tool_result": {
          const { run_id, iteration_index, msg_item, step } = data as {
            run_id: string;
            iteration_index: number;
            msg_item: {
              id: string;
              call_id: string;
              type: "function_call_output";
              role: string;
              function_output: Record<string, unknown>;
              status: string;
              conversation_id: string;
              created_at: number;
              updated_at: number;
              step?: string | null;
            };
            step?: string;
          };
          if (matchedFacebookId && msg_item) {
            dispatch(
              updateToolResult({
                conversationType: conversation_type,
                facebookId: matchedFacebookId,
                run_id,
                iteration_index,
                msg_item: msg_item as FunctionCallOutputMessageItem,
                step,
              }),
            );
          }
          break;
        }

        case "iteration.done": {
          const { run_id, iteration_index, has_more, step } = data as {
            run_id: string;
            iteration_index: number;
            has_more: boolean;
            step?: string;
          };
          if (matchedFacebookId) {
            dispatch(
              completeIteration({
                conversationType: conversation_type,
                facebookId: matchedFacebookId,
                run_id,
                iteration_index,
                has_more,
                step,
              }),
            );
          }
          break;
        }

        case "run.completed": {
          const { history_id, suggestions } = data as {
            history_id: string;
            suggestions: Array<{
              message: string;
              image_urls?: string[] | null;
              video_url?: string | null;
              attachment_url?: string | null;
            }>;
          };
          if (matchedFacebookId && history_id && suggestions) {
            dispatch(
              completeSuggestRun({
                conversationType: conversation_type,
                uuid: conversation_id,
                history_id,
                suggestions,
              }),
            );
          }
          break;
        }

        case "run.error": {
          const { run_id, error, code } = data as {
            run_id: string;
            error: string;
            code?: string;
          };
          if (matchedFacebookId) {
            if (error) {
              customToast.error(error);
            }
            dispatch(
              errorSuggestRun({
                conversationType: conversation_type,
                uuid: conversation_id,
                run_id,
                error,
                code,
              }),
            );
          }
          break;
        }

        case "generating":
          if (matchedFacebookId) {
            dispatch(
              addPendingSuggestRequest({
                conversationType: conversation_type,
                facebookId: matchedFacebookId,
                uuid: conversation_id,
              }),
            );
          }
          break;

        case "thinking.started":
          if (matchedFacebookId) {
            dispatch(
              updateSuggestResponseThinking({
                conversationType: conversation_type,
                facebookId: matchedFacebookId,
                content: "",
                status: "streaming",
              }),
            );
          }
          break;

        case "thinking.delta":
          if (matchedFacebookId && "delta" in data && data.delta) {
            dispatch(
              updateSuggestResponseThinking({
                conversationType: conversation_type,
                facebookId: matchedFacebookId,
                content: data.delta,
                status: "streaming",
              }),
            );
          }
          break;

        case "thinking.done":
          if (matchedFacebookId) {
            dispatch(
              updateSuggestResponseThinking({
                conversationType: conversation_type,
                facebookId: matchedFacebookId,
                status: "completed",
              }),
            );
          }
          break;

        case "tool_call":
        case "tool_result":
          // Legacy tool events - no-op, new flow uses tool_call.started and tool_result
          break;

        case "completed": {
          const d = data as {
            history_id?: string;
            suggestions?: Array<{
              message: string;
              image_urls?: string[] | null;
              video_url?: string | null;
              attachment_url?: string | null;
            }>;
          };
          if (matchedFacebookId && d.history_id && d.suggestions) {
            dispatch(
              completeSuggestRun({
                conversationType: conversation_type,
                uuid: conversation_id,
                history_id: d.history_id,
                suggestions: d.suggestions,
              }),
            );
          }
          break;
        }

        case "error": {
          const d = data as { error?: string };
          if (matchedFacebookId) {
            if (d.error) {
              customToast.error(d.error);
            }
            dispatch(
              errorPendingSuggestRequest({
                conversationType: conversation_type,
                uuid: conversation_id,
              }),
            );
          }
          break;
        }

        default:
          console.warn(
            `Unknown suggest response event_name: ${event_name}`,
            data,
          );
          break;
      }
    };

    socket.on("suggest_response.event", handleSuggestResponseEvent);

    return () => {
      socket.off("suggest_response.event", handleSuggestResponseEvent);
    };
  }, [socket, dispatch]);
};
