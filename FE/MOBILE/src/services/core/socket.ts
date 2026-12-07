import { io } from "socket.io-client"

import { SOCKET_URL } from "@/config/env"
import { isRefreshTokenReusedError, requestNewAccessTokenResult } from "@/services/core/api"
import { emitAppEvent } from "@/services/core/events"
import { getAccessToken, setAccessToken } from "@/services/core/token"

// The BE verifies the access token on connect
// (BE/src/configs/socket.ts reads socket.handshake.auth.token).
const socket = io(SOCKET_URL, {
    autoConnect: false,
    auth: (callback: (data: { token: string | null }) => void) => {
        callback({ token: getAccessToken() })
    },
})

export const connectSocket = (): void => {
    const token = getAccessToken()

    if (!token) {
        return
    }

    socket.auth = { token }

    if (socket.connected) {
        socket.disconnect()
    }

    socket.connect()
}

export const disconnectSocket = (): void => {
    socket.disconnect()
}

socket.on("connect_error", async (error) => {
    const message = error?.message ?? ""

    if (message !== "Access token has expired!" && message !== "Invalid access token!") {
        return
    }

    const { accessToken: newToken, error: refreshError } = await requestNewAccessTokenResult()

    if (!newToken) {
        socket.disconnect()

        if (isRefreshTokenReusedError(refreshError)) {
            emitAppEvent("auth:session-invalidated")
        }
        else {
            emitAppEvent("auth:session-expired")
        }

        return
    }

    setAccessToken(newToken)
    socket.auth = { token: newToken }
    socket.connect()
})

export default socket
