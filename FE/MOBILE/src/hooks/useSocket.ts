import socket from "@/services/core/socket"

// TODO: implement.
//
// Wraps services/core/socket.ts.
// Exposes { socket, connected }. Connects on mount when a token exists,
// disconnects on unmount.

export interface UseSocketResult {
    socket: typeof socket
    connected: boolean
}

export const useSocket = (): UseSocketResult => {
    throw new Error("not implemented")
}
