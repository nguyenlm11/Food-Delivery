export interface LoginBody {
    email: string
    password: string
}

// The BE returns refreshToken in the body only for mobile clients
// (X-Platform: mobile header). See BE/src/controllers/auth.controller.ts.
export interface LoginResponse {
    accessToken: string
    refreshToken: string
}

export interface RefreshResponse {
    accessToken: string
    refreshToken: string
}

// GET /api/auth/me — BE populates roleId with `name`.
// roleId.name is "CUSTOMER" or "DRIVER" for mobile accounts.
export interface AuthUser {
    _id: string
    fullname: string
    email: string
    avatar?: string
    birthday?: string
    phone?: string
    status?: string
    roleId: {
        _id: string
        name: "CUSTOMER" | "DRIVER" | "ADMIN" | "OWNER" | "RESTAURANT"
    }
}
