"use client";

import React from "react";
import { MessageBlock } from "./MessageBlock";
import { renderMessageContent } from "../message-content-renderer";

interface UserMessageBlockProps {
  content: unknown;
  timestamp?: string;
  isHidden?: boolean;
  label?: string; // Optional custom label (e.g., "System-Injected Message")
  onClick?: () => void;
}

export function UserMessageBlock({
  content,
  timestamp,
  isHidden,
  label,
  onClick
}: UserMessageBlockProps) {
  return (
    <div onClick={onClick} className={onClick ? "cursor-pointer" : ""}>
      <MessageBlock
        type="user"
        status="completed"
        timestamp={timestamp}
        label={label}
        isHidden={isHidden}
      >
        {renderMessageContent(content)}
      </MessageBlock>
    </div>
  );
}

