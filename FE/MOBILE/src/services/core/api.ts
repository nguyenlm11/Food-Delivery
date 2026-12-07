import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios"

import { API_URL } from "@/config/env"
import { emitAppEvent } from "@/services/core/events"
import { getErrorData } from "@/services/core/error"
import { clearRefreshToken, getRefreshToken, setRefreshToken } from "@/services/core/storage"
import { getAccessToken, setAccessToken } from "@/services/core/token"

// The default "X-Platform: mobile" header tells the BE that this is a
// native client, so the refresh token is returned in the response body
// instead of a cookie (native has no cookie jar).
const api = axios.create({
    baseURL: `${API_URL}/api`,
    headers: {
        "Content-Type": "application/json",
        "X-Platform": "mobile",
    },
})

// Separate instance for the refresh call — it must not go through the
// interceptors below, otherwise a failed refresh would recurse.
const refreshApi = axios.create({
    baseURL: `${API_URL}/api`,
    headers: {
        "Content-Type": "application/json",
        "X-Platform": "mobile",
    },
})

// Endpoints that must never trigger a refresh attempt.
const authPathsWithoutRefresh = [
    "/auth/login",
    "/auth/staff-login",
    "/auth/refresh-token",
    "/auth/logout",
]

let refreshPromise: any = null

const canRetryWithRefresh = (url?: string) => {
    if (!url) {
        return false
    }

    return !authPathsWithoutRefresh.some((path) => url.includes(path))
}

const endSession = () => {
    setAccessToken(null)
    emitAppEvent("auth:session-expired")
}

const notifySessionInvalidated = () => {
    setAccessToken(null)
    emitAppEvent("auth:session-invalidated")
}

export const isRefreshTokenReusedError = (error: unknown): boolean => {
    return getErrorData(error)?.code === "AUTH_REFRESH_TOKEN_REUSED"
}

export const requestNewAccessTokenResult = async () => {
    if (!refreshPromise) {
        refreshPromise = (async () => {
            const refreshToken = await getRefreshToken()

            // No token stored -> nothing to refresh. Do NOT call the endpoint:
            // the BE answers 401 AUTH_REFRESH_TOKEN_MISSING and the
            // interceptor would tear down a session that never existed.
            if (!refreshToken) {
                return { error: new Error("AUTH_REFRESH_TOKEN_MISSING") }
            }

            try {
                const response = await refreshApi.post("/auth/refresh-token", { refreshToken })
                const data = response.data?.data

                // The BE rotates the refresh token on every use and revokes
                // the presented one, so the new one MUST be persisted before
                // the next call. Presenting a revoked token revokes the whole
                // family and kills the session permanently.
                if (data?.refreshToken) {
                    await setRefreshToken(data.refreshToken)
                }

                return { accessToken: data?.accessToken, refreshToken: data?.refreshToken }
            }
            catch (error) {
                return { error }
            }
        })().finally(() => {
            refreshPromise = null
        })
    }

    return refreshPromise
}

api.interceptors.request.use((config) => {
    const token = getAccessToken()

    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }

    return config
})

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined
        const requestUrl = originalRequest?.url
        const status = (error as AxiosError)?.response?.status

        // A 403 is an ordinary authorization outcome (checkRole,
        // checkActiveAccount) — it must NOT end the session.
        if (status !== 401) {
            return Promise.reject(error)
        }

        if (!originalRequest || originalRequest._retry || !canRetryWithRefresh(requestUrl)) {
            return Promise.reject(error)
        }

        originalRequest._retry = true

        const { accessToken: newAccessToken, error: refreshError } = await requestNewAccessTokenResult()

        if (isRefreshTokenReusedError(refreshError)) {
            await clearRefreshToken()
            notifySessionInvalidated()
            return Promise.reject(error)
        }

        if (refreshError) {
            const refreshStatus = (refreshError as AxiosError)?.response?.status

            // The refresh token is invalid / expired / missing -> the session
            // is gone for good, the user has to log in again.
            if (refreshStatus === 401 || refreshStatus === undefined) {
                await clearRefreshToken()
                endSession()
            }

            return Promise.reject(error)
        }

        if (!newAccessToken) {
            endSession()
            return Promise.reject(error)
        }

        setAccessToken(newAccessToken)
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`

        return api(originalRequest)
    },
)

export default api
