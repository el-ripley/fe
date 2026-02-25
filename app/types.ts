export type MessageConversation = {
  id: string;
  type: "message";
  user: { name: string; avatar: string };
  lastMessage: string;
  timestamp: Date;
  unread: boolean;
  fanpage: { name: string; avatar: string };
};

export type CommentConversation = {
  id: string;
  type: "comment";
  post: { text: string; thumbnail: string };
  participants: Array<{ name: string; avatar: string }>;
  rootComment: { author: string; text: string };
  timestamp: Date;
  unread: boolean;
  fanpage: { name: string; avatar: string };
};

export type Conversation = MessageConversation | CommentConversation;
