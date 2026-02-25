"use client";

import React, { useState } from "react";
import { MessageStatus } from "./MessageBlock";

interface TodoItem {
  id: string;
  content: string;
  status: "pending" | "in_progress" | "completed";
}

interface TodoWriteBlockProps {
  toolName: string;
  arguments?: Record<string, unknown> | null;
  result?: unknown | null;
  status?: MessageStatus;
  timestamp?: string;
  isHidden?: boolean;
}

// Parse todos from arguments or result
const parseTodos = (args: Record<string, unknown> | null | undefined, result: unknown): TodoItem[] => {
  // Try to parse result if it's a JSON string
  let parsedResult = result;
  if (typeof result === "string") {
    try {
      parsedResult = JSON.parse(result);
    } catch {
      // If parsing fails, use original result
    }
  }
  
  // Try to get todos from result first (most common case)
  if (parsedResult && typeof parsedResult === "object" && parsedResult !== null) {
    const resultObj = parsedResult as Record<string, unknown>;
    
    // Check if result has todos array
    if ("todos" in resultObj && Array.isArray(resultObj.todos)) {
      return resultObj.todos.map((todo: unknown, index: number) => {
        if (typeof todo === "object" && todo !== null) {
          const todoObj = todo as Record<string, unknown>;
          const content = 
            todoObj.content ?? 
            todoObj.text ?? 
            todoObj.description ?? 
            todoObj.task ?? 
            todoObj.title ?? 
            "";
          return {
            id: String(todoObj.id ?? todoObj.todoId ?? index),
            content: String(content),
            status: (todoObj.status as "pending" | "in_progress" | "completed") ?? "pending",
          };
        }
        return {
          id: String(index),
          content: String(todo),
          status: "pending" as const,
        };
      });
    }
    
    // Check if result is directly an array
    if (Array.isArray(parsedResult)) {
      return parsedResult.map((todo: unknown, index: number) => {
        if (typeof todo === "object" && todo !== null) {
          const todoObj = todo as Record<string, unknown>;
          const content = 
            todoObj.content ?? 
            todoObj.text ?? 
            todoObj.description ?? 
            todoObj.task ?? 
            todoObj.title ?? 
            "";
          return {
            id: String(todoObj.id ?? todoObj.todoId ?? index),
            content: String(content),
            status: (todoObj.status as "pending" | "in_progress" | "completed") ?? "pending",
          };
        }
        return {
          id: String(index),
          content: String(todo),
          status: "pending" as const,
        };
      });
    }
  }
  
  // Try to get todos from arguments
  if (args && typeof args === "object" && args !== null) {
    if ("todos" in args && Array.isArray(args.todos)) {
      return args.todos.map((todo: unknown, index: number) => {
        if (typeof todo === "object" && todo !== null) {
          const todoObj = todo as Record<string, unknown>;
          const content = 
            todoObj.content ?? 
            todoObj.text ?? 
            todoObj.description ?? 
            todoObj.task ?? 
            todoObj.title ?? 
            "";
          return {
            id: String(todoObj.id ?? todoObj.todoId ?? index),
            content: String(content),
            status: (todoObj.status as "pending" | "in_progress" | "completed") ?? "pending",
          };
        }
        return {
          id: String(index),
          content: String(todo),
          status: "pending" as const,
        };
      });
    }
    
    // Check if merge field exists (from todo_write tool)
    if ("merge" in args && typeof args.merge === "boolean") {
      // If merge is true, we might need to look at result
      // For now, try to get todos from result
    }
  }
  
  return [];
};

// Status icon component
const StatusIcon = ({ status }: { status: TodoItem["status"] }) => {
  if (status === "completed") {
    return (
      <svg
        className="h-4 w-4 text-emerald-400"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="10" />
        <path d="M9 12l2 2 4-4" />
      </svg>
    );
  }
  
  if (status === "in_progress") {
    return (
      <svg
        className="h-4 w-4 text-amber-400"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="10" />
        <path d="M10 8l4 4-4 4" />
      </svg>
    );
  }
  
  // pending - empty circle
  return (
    <svg
      className="h-4 w-4 text-slate-400"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
    </svg>
  );
};

export function TodoWriteBlock({
  toolName,
  arguments: args,
  result,
  status = "completed",
  timestamp,
  isHidden,
}: TodoWriteBlockProps) {
  const [isCollapsed, setIsCollapsed] = useState(false); // Auto-expanded by default
  
  const todos = parseTodos(args, result);
  const todoCount = todos.length;
  
  if (isHidden) return null;

  return (
    <div className="rounded bg-slate-700/20 transition-colors">
      {/* Header - always visible */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="w-full flex items-center justify-between py-2 px-3 cursor-pointer hover:bg-slate-700/30 transition-colors rounded"
        type="button"
      >
        <div className="flex items-center gap-2">
          {/* Todo list icon */}
          <svg
            className="h-4 w-4 text-slate-300"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="4" cy="7" r="1.5" />
            <circle cx="4" cy="17" r="1.5" />
            <line x1="7" y1="7" x2="20" y2="7" />
            <line x1="7" y1="17" x2="20" y2="17" />
          </svg>
          <span className="text-sm text-slate-300">
            To-dos {todoCount > 0 ? todoCount : ""}
          </span>
          {timestamp && (
            <span className="text-[11px] text-slate-500">{timestamp}</span>
          )}
        </div>
        <svg
          className={`h-4 w-4 text-slate-400 transition-transform ${isCollapsed ? "" : "rotate-90"}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </button>

      {/* Expanded content */}
      {!isCollapsed && (
        <div className="px-3 pb-3">
          <div className="border-t border-slate-600/30 pt-3">
            {todoCount === 0 ? (
              <p className="text-xs italic text-slate-500">No todos found.</p>
            ) : (
              <div className="space-y-2">
                {todos.map((todo) => (
                  <div
                    key={todo.id}
                    className="flex items-start gap-2 text-sm text-slate-300"
                  >
                    <div className="mt-0.5 flex-shrink-0">
                      <StatusIcon status={todo.status} />
                    </div>
                    <span
                      className={`flex-1 ${
                        todo.status === "completed"
                          ? "line-through text-slate-500"
                          : ""
                      }`}
                    >
                      {todo.content}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
