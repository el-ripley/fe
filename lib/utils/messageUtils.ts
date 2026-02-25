/**
 * Returns true when the message was sent by the suggest_response AI agent (auto-reply).
 * Messages from admin (sent from FE) have metadata null/undefined.
 */
export function isMessageSentByAI(
  message: { metadata?: { sent_by?: string } | null },
): boolean {
  return message.metadata?.sent_by === "ai_agent";
}
