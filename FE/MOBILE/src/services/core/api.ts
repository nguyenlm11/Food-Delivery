import axios, { type InternalAxiosRequestConfig } from "axios"

import { API_URL } from "@/config/env"
import { getErrorData } from "@/services/core/error"

// TODO: implement the response interceptor.
//
// Implementation contract:
// - Request interceptor: attach `Bearer ${getAccessToken()}`
// - Response interceptor: on 401 ONLY, call /auth/refresh-token with
//   { refreshToken } from storage, persist the ROTATED refreshToken,
//   set the new access token, retry the original request once (_retry flag).
// - 403 must NOT end the session. checkRole and checkActiveAccount both
//   return 403 for ordinary authorization conditions
//   (BE/src/middlewares/jwt.middleware.ts:56,
//    BE/src/middlewares/account.middleware.ts:20-23).
// - On AUTH_REFRESH_TOKEN_REUSED / AUTH_REFRESH_TOKEN_MISSING /
//   AUTH_REFRESH_TOKEN_INVALID: clear storage and emit
//   "auth:session-invalidated" / "auth:session-expired" via core/events.ts.
// - Single in-flight refresh promise, as in FE/WEB/src/services/core/api.ts.
// - withCredentials is NOT set (native has no cookie jar); it is only
//   relevant on web.
//
// The default "X-Platform: mobile" header tells the BE to also return the
// refresh token in the response body
// (BE/src/controllers/auth.controller.ts reads req.headers["x-platform"]).

const api = axios.create({
    baseURL: `${API_URL}/api`,
    headers: {
        "Content-Type": "application/json",
        "X-Platform": "mobile",
    },
})

api.interceptors.request.use((config) => {
    // TODO: attach the access token
    void config
    return config
})

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        // TODO: refresh on 401, retry once, end session only on 401
        void (error as { config?: InternalAxiosRequestConfig })
        return Promise.reject(error)
    },
)

export const isRefreshTokenReusedError = (error: unknown): boolean => {
    return getErrorData(error)?.code === "AUTH_REFRESH_TOKEN_REUSED"
}

export const requestNewAccessTokenResult = async (): Promise<{ accessToken?: string; error?: unknown }> => {
    throw new Error("not implemented")
}

export default api
