import type { AxiosResponse } from "axios"

import api from "@/services/core/api"
import type { AuthUser, LoginBody, LoginResponse, RefreshResponse } from "@/types/domain/auth"

// Endpoints: POST /api/auth/login, POST /api/auth/refresh-token,
//            POST /api/auth/logout, GET /api/auth/me
//
// login() calls /auth/login — NOT /auth/staff-login, which selects
// WEB_ROLES and would fail every customer login with AUTH_ROLE_NOT_ALLOWED.

export const login = (body: LoginBody): Promise<AxiosResponse<{ data: LoginResponse }>> => {
    return api.post("/auth/login", body)
}

export const refreshAccessToken = (refreshToken: string): Promise<AxiosResponse<{ data: RefreshResponse }>> => {
    return api.post("/auth/refresh-token", { refreshToken })
}

export const logout = (refreshToken: string): Promise<AxiosResponse<unknown>> => {
    return api.post("/auth/logout", { refreshToken })
}

export const getMe = (): Promise<AxiosResponse<{ data: AuthUser }>> => {
    return api.get("/auth/me")
}
