import { useCallback } from "react";
import { useSocket } from "./useSocket";
import type {
  UpdateActiveTabPayload,
  AgentTriggerPayload,
  AgentStopPayload,
  EditHumesRegeneratePayload,
} from "../types";

/**
 * Hook returning helper emitters for agent socket events.
 * Purposefully side-effect free so it can be used anywhere without
 * re-registering listeners.
 */
export const useAgentSocketEmitters = (): {
  emitUpdateActiveTab: (payload: UpdateActiveTabPayload) => void;
  triggerAgent: (payload: AgentTriggerPayload) => void;
  stopAgent: (payload: AgentStopPayload) => void;
  editHumesRegenerate: (payload: EditHumesRegeneratePayload) => void;
} => {
  const { socket, isConnected } = useSocket();

  const emitUpdateActiveTab = useCallback(
    (payload: UpdateActiveTabPayload) => {
      if (!socket) return;

      if (payload.target === "customer") {
        const sanitizedId = payload.tab.id.trim();
        if (!sanitizedId) {
          console.warn(
            "[socket] Skipping update_active_tab for customer: empty tab id",
            payload,
          );
          return;
        }
        socket.emit("update_active_tab", {
          ...payload,
          tab: { ...payload.tab, id: sanitizedId },
        });
        return;
      }

      const sanitizedConversationId = payload.tab.trim();
      if (!sanitizedConversationId) {
        console.warn(
          "[socket] Skipping update_active_tab for agent: empty conversation id",
          payload,
        );
        return;
      }

      socket.emit("update_active_tab", {
        target: "agent",
        tab: sanitizedConversationId,
      });
    },
    [socket],
  );

  const triggerAgent = useCallback(
    (payload: AgentTriggerPayload) => {
      if (!socket) {
        return;
      }

      console.log("🤖 Emitting agent_trigger to server", {
        payload,
        isConnected,
      });
      socket.emit("agent_trigger", payload);
    },
    [socket, isConnected],
  );

  const stopAgent = useCallback(
    (payload: AgentStopPayload) => {
      if (!socket) {
        return;
      }

      console.log("🛑 Emitting agent_stop to server", {
        payload,
        isConnected,
      });
      socket.emit("agent_stop", payload);
    },
    [socket, isConnected],
  );

  const editHumesRegenerate = useCallback(
    (payload: EditHumesRegeneratePayload) => {
      if (!socket) {
        return;
      }

      console.log("✏️ Emitting edit_humes_regenerate to server", {
        payload,
        isConnected,
      });
      socket.emit("edit_humes_regenerate", payload);
    },
    [socket, isConnected],
  );

  return {
    emitUpdateActiveTab,
    triggerAgent,
    stopAgent,
    editHumesRegenerate,
  };
};

