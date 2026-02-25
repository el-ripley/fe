import { useContext } from "react";
import { SocketContext } from "../context";
import type { SocketContextType } from "../types";

/**
 * Custom hook to access socket context
 * @returns Socket context value containing socket instance, connection status, and error state
 * @throws Error if used outside of SocketProvider
 */
export const useSocket = (): SocketContextType => {
  const context = useContext(SocketContext);

  if (!context) {
    throw new Error(
      "useSocket must be used within a SocketProvider. " +
        "Make sure your component is wrapped with SocketProvider.",
    );
  }

  return context;
};

