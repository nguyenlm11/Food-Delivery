import api from "@/services/core/api"
import type { LoginBody } from "@/types/domain/auth"

// Endpoints: POST /api/auth/login, POST /api/auth/refresh-token,
//            POST /api/auth/logout, GET /api/auth/me
//
// login() calls /auth/login — NOT /auth/staff-login, which selects
// WEB_ROLES and would fail every customer login with AUTH_ROLE_NOT_ALLOWED.
//
// Response của BE không type riêng — dùng `any`.

export const login = (body: LoginBody) => {
    return api.post("/auth/login", body)
}

export const refreshAccessToken = (refreshToken: string) => {
    return api.post("/auth/refresh-token", { refreshToken })
}

export const logout = (refreshToken: string) => {
    return api.post("/auth/logout", { refreshToken })
}

export const getMe = () => {
    return api.get("/auth/me")
}
