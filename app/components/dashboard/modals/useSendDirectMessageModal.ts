"use client";

import { useCallback } from "react";
import { useComments } from "@/lib/hooks/useComments";

export function useSendDirectMessageModal() {
  // Hooks
  const comments = useComments();

  // Send direct message to commenter
  const sendDirectMessage = useCallback(
    async (commentId: string, message: string) => {
      await comments.sendDirectMessage(commentId, message);
    },
    [comments],
  );

  return {
    sendDirectMessage,
  };
}
