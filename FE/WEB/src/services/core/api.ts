import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios"
import { getAccessToken, setAccessToken } from "./token"
import type { BackendErrorResponse } from "@/types/core"

const api = axios.create({
    baseURL: '/api',
    withCredentials: true,
    headers: {
        "Content-Type": "application/json",
    },
})

const refreshApi = axios.create(api.defaults)

const authPathsWithoutRefresh = [
    "/auth/login",
    "/auth/staff-login",
    "/auth/refresh-token",
    "/auth/logout",
]

let refreshPromise: Promise<{ accessToken?: string; error?: unknown }> | null = null

const isSessionInvalid = (error: unknown) => {
    const status = (error as AxiosError)?.response?.status
    return status === 401 || status === 403
}

const canRetryWithRefresh = (url?: string) => {
    if (!url) {
        return false
    }

    return !authPathsWithoutRefresh.some((path) => url.includes(path))
}

const endSession = () => {
    setAccessToken(null)
    window.dispatchEvent(new Event("auth:session-expired"))
}

const notifySessionInvalidated = () => {
    setAccessToken(null)
    window.dispatchEvent(new Event("auth:session-invalidated"))
}

const getErrorCode = (error: unknown) => {
    const response = (error as AxiosError)?.response
    return (response?.data as BackendErrorResponse | undefined)?.code
}

export const isRefreshTokenReusedError = (error: unknown) => {
    return getErrorCode(error) === "AUTH_REFRESH_TOKEN_REUSED"
}

export const requestNewAccessTokenResult = async (): Promise<{ accessToken?: string; error?: unknown }> => {
    if (!refreshPromise) {
        refreshPromise = refreshApi
            .post("/auth/refresh-token")
            .then((response) => ({ accessToken: response.data.data.accessToken as string | undefined }))
            .catch((error) => ({ error }))
            .finally(() => {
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

        if (error.response?.status === 401 && originalRequest?._retry) {
            endSession()
            return Promise.reject(error)
        }

        if (
            error.response?.status !== 401 ||
            !originalRequest ||
            originalRequest._retry ||
            !canRetryWithRefresh(requestUrl)
        ) {
            return Promise.reject(error)
        }

        originalRequest._retry = true

        const { accessToken: newAccessToken, error: refreshError } = await requestNewAccessTokenResult()

        if (isRefreshTokenReusedError(refreshError)) {
            notifySessionInvalidated()
            return Promise.reject(error)
        }

        if (refreshError) {
            if (isSessionInvalid(refreshError)) {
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
