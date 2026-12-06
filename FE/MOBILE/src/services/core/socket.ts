import { io } from "socket.io-client"

import { SOCKET_URL } from "@/config/env"

// TODO: implement
//
// Implementation contract:
// - socket.io-client, io(SOCKET_URL, { autoConnect: false })
// - auth: (cb) => cb({ token: getAccessToken() })  — same as
//   FE/WEB/src/services/core/socket.ts
// - On "connect_error" with message "Access token has expired!" or
//   "Invalid access token!": request a new access token, then reconnect.
//   On failure: disconnect and emit the session-expired /
//   session-invalidated event via core/events.ts.
// - Events consumed by the app: "order:updated" (customer order status).
//
// NOTE: the BE does not currently emit "order:updated" —
// BE/src/controllers/order.controller.ts has zero .emit() calls. Until the
// BE change lands, only the client-side polling fallback works.

const socket = io(SOCKET_URL, {
    autoConnect: false,
    // TODO: auth: (cb) => cb({ token: getAccessToken() })
})

export const connectSocket = (): void => {
    // TODO: set socket.auth from the current access token, then connect
}

export const disconnectSocket = (): void => {
    socket.disconnect()
}

export default socket
