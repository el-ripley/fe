"use client";

import React, { createContext, useEffect, useState, useRef } from "react";
import { useSelector } from "react-redux";
import { io, Socket } from "socket.io-client";
import { RootState } from "../store/store";
import { API_CONFIG } from "../config";
import { SocketContextType, SocketProviderProps } from "./types";

export const SocketContext = createContext<SocketContextType>({
  socket: null,
  isConnected: false,
  connectionError: null,
});

export const SocketProvider: React.FC<SocketProviderProps> = ({ children }) => {
  const { user, isAuthenticated, accessToken } = useSelector(
    (state: RootState) => state.auth,
  );
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const reconnectAttempts = useRef(0);
  const maxReconnectAttempts = 5;
  const hasInitializedRef = useRef(false);

  useEffect(() => {
    // Only connect if user is authenticated and we have a user ID
    if (!isAuthenticated || !user?.id || !accessToken) {
      if (socket) {
        console.log("🔌 Disconnecting socket - user not authenticated");
        socket.removeAllListeners();
        socket.disconnect();
        setSocket(null);
        setIsConnected(false);
      }
      hasInitializedRef.current = false;
      return;
    }

    // Avoid double-invocation in React 18 StrictMode and repeated initializations
    if (hasInitializedRef.current) return;
    hasInitializedRef.current = true;

    // Create a new socket for current auth context

    console.log("🔌 Initializing Socket.IO connection for user:", user.id);

    // Create socket connection
    const newSocket = io(API_CONFIG.BASE_URL, {
      auth: {
        token: accessToken,
      },
      transports: ["websocket", "polling"],
      autoConnect: true,
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: maxReconnectAttempts,
      timeout: 20000,
    });

    // Base socket event handlers co-located in context
    newSocket.on("connect", () => {
      console.log("✅ Socket connected successfully");
      setIsConnected(true);
      setConnectionError(null);
      reconnectAttempts.current = 0;
      const userRoom = `user_${user.id}`;
      console.log("🏠 Joining room:", userRoom);
      newSocket.emit("join_room", userRoom);
    });

    newSocket.on("disconnect", (reason: string) => {
      console.log("❌ Socket disconnected:", reason);
      setIsConnected(false);
      if (reason === "io server disconnect") {
        console.log("🔄 Server disconnected, attempting to reconnect...");
      }
    });

    newSocket.on("connect_error", (error: Error) => {
      console.error("❌ Socket connection error:", error);
      setConnectionError(error.message);
      reconnectAttempts.current++;
      if (reconnectAttempts.current >= maxReconnectAttempts) {
        console.error("❌ Max reconnection attempts reached");
        setConnectionError("Failed to connect after multiple attempts");
      }
    });

    newSocket.on("reconnect", (attemptNumber: number) => {
      console.log(`✅ Socket reconnected after ${attemptNumber} attempts`);
      setIsConnected(true);
      setConnectionError(null);
      reconnectAttempts.current = 0;
    });

    newSocket.on("reconnect_failed", () => {
      console.error("❌ Socket reconnection failed");
      setConnectionError("Reconnection failed");
    });

    newSocket.on("joined_room", (room: string) => {
      console.log("🏠 Successfully joined room:", room);
    });

    newSocket.on("error", (error: Error) => {
      console.error("❌ Socket error:", error);
      setConnectionError(error.message || "Socket error occurred");
    });
    
    setSocket(newSocket);

    // Cleanup on unmount or dependency change
    return () => {
      console.log("🧹 Cleaning up socket connection");
      newSocket.removeAllListeners();
      newSocket.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isAuthenticated, user?.id, accessToken]); // Re-run when auth state changes

  const contextValue: SocketContextType = {
    socket,
    isConnected,
    connectionError,
  };

  return (
    <SocketContext.Provider value={contextValue}>
      {children}
    </SocketContext.Provider>
  );
};
