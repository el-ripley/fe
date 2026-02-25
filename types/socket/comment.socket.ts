import type { CommentThreadSummary, Comment } from "../api";

// Comment socket event data (matches backend CommentSocketEventData)
export interface CommentSocketEventData {
  page_id: string;
  conversation: CommentThreadSummary;
  mutated_comment: Comment;
  action: "add" | "edited" | "remove" | "hide" | "unhide";
  timestamp: number;
}

// Comment event (when comment is added, edited, removed, hidden, or unhidden)
export interface CommentEvent {
  type: "comment_event";
  event: CommentSocketEventData;
  source: "facebook";
}
