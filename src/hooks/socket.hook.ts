"use client";

import { useContext } from "react";

import { SocketContext } from "@/providers/socket.provider";
import type { SocketStatus } from "@/types";

/** The shared Socket.IO client (null until the session connects it). */
export function useSocket() {
  return useContext(SocketContext);
}

export function useSocketStatus(): SocketStatus {
  return useContext(SocketContext).status;
}

export function useSocketIsConnected(): boolean {
  return useContext(SocketContext).isConnected;
}
