"use client";

import { useSocket } from "../../../../lib/socketio/hooks";

export function SocketStatus() {
  const { isConnected, connectionError } = useSocket();

  return (
    <div className="flex items-center space-x-2">
      <div
        className={`w-2 h-2 rounded-full ${
          isConnected
            ? "bg-green-400"
            : connectionError
            ? "bg-red-400"
            : "bg-yellow-400"
        }`}
      />
      <span className="text-xs text-gray-500 dark:text-slate-400 hidden md:block">
        {isConnected
          ? "Real-time Connected"
          : connectionError
          ? "Connection Error"
          : "Connecting..."}
      </span>
    </div>
  );
}
