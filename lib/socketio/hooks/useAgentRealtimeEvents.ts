import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { useSocket } from "./useSocket";
import { useRefetchContext } from "./useRefetchContext";
import { ingestAgentEvent } from "@/lib/store/slice/openaiConversationsSlice";
import { ingestAgentRunEvent } from "@/lib/store/slice/agentRunsSlice";
import type { AgentEventPayload, AgentRunStoppedPayload } from "../types";

export const useAgentRealtimeEvents = (): void => {
  const dispatch = useDispatch();
  const { socket } = useSocket();
  const { refetchContext } = useRefetchContext();

  useEffect(() => {
    if (!socket) {
      return;
    }

    const handleEvent = (payload: AgentEventPayload) => {
      if (!payload?.conv_id || !payload?.branch_id) {
        return;
      }

      try {
        dispatch(
          ingestAgentEvent({
            conversationId: payload.conv_id,
            branchId: payload.branch_id,
            agentResponseId: payload.agent_response_id ?? null,
            messageType: payload.type ?? null,
            eventName: payload.event_name ?? null,
            msgItem: payload.msg_item ?? null,
            msgId: typeof payload.msg_id === "string" ? payload.msg_id : null,
            delta: typeof payload.delta === "string" ? payload.delta : null,
            // Subagent metadata
            isSubagent: Boolean(payload.is_subagent),
            parentConversationId: typeof payload.parent_conversation_id === "string" ? payload.parent_conversation_id : undefined,
            taskCallId: typeof payload.task_call_id === "string" ? payload.task_call_id : undefined,
          }),
        );

        const shouldTrackRunEvent =
          Boolean(payload.agent_response_id) ||
          payload.type === "auto_suggest" ||
          (typeof payload.event_name === "string" &&
            payload.event_name.startsWith("auto_suggest.")) ||
          (typeof payload.event_name === "string" &&
            payload.event_name.startsWith("summarization.")) ||
          payload.event_name === "agent.run.stopped";

        if (shouldTrackRunEvent) {
          dispatch(
            ingestAgentRunEvent({
              conversationId: payload.conv_id,
              branchId: payload.branch_id,
              agentResponseId: payload.agent_response_id ?? null,
              messageType: payload.type ?? null,
              eventName: payload.event_name ?? null,
              hasMessageItem: Boolean(payload.msg_item),
              receivedAt: Date.now(),
            }),
          );
        }

        if (payload.event_name === "agent.run.completed") {
          refetchContext(payload.conv_id, payload.branch_id);
        }

        if (payload.event_name === "agent.run.stopped") {
          refetchContext(payload.conv_id, payload.branch_id);
        }
        
        // Refetch context after summarization completes
        if (payload.event_name === "summarization.completed") {
          refetchContext(payload.conv_id, payload.branch_id);
        }
      } catch (error) {
        console.error("Error in handleEvent:", error);
      }
    };

    const handleRunStopped = (payload: AgentRunStoppedPayload) => {
      if (!payload?.conv_id || !payload?.branch_id || !payload?.agent_response_id) {
        return;
      }

      try {
        dispatch(
          ingestAgentRunEvent({
            conversationId: payload.conv_id,
            branchId: payload.branch_id,
            agentResponseId: payload.agent_response_id,
            messageType: null,
            eventName: "agent.run.stopped",
            hasMessageItem: false,
            receivedAt: Date.now(),
          }),
        );

        refetchContext(payload.conv_id, payload.branch_id);
      } catch (error) {
        console.error("Error in handleRunStopped:", error);
      }
    };

    socket.on("agent.event", handleEvent);
    socket.on("agent.run.stopped", handleRunStopped);
    
    return () => {
      socket.off("agent.event", handleEvent);
      socket.off("agent.run.stopped", handleRunStopped);
    };
  }, [socket, dispatch, refetchContext]);
};

