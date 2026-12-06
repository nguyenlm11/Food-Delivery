import { createContext, useContext, type ReactNode } from "react"

import type { AuthUser } from "@/types/domain/auth"

// TODO: implement.
//
// Port of FE/WEB/src/contexts/AuthContext.tsx, with these differences:
// - The refresh token is read from core/storage (SecureStore on native,
//   localStorage on web) and sent in the REQUEST BODY to /auth/refresh-token.
// - On mount: read the refresh token; if ABSENT, skip the refresh call
//   entirely and set isLoading = false. Calling refresh with no token
//   returns 401 AUTH_REFRESH_TOKEN_MISSING and trips the interceptor's
//   endSession path.
// - On a successful refresh, persist the ROTATED refresh token (see
//   core/storage.ts).
// - login() calls /auth/login and stores response.data.refreshToken BEFORE
//   calling loadUser().
// - The role comes from GET /api/auth/me -> roleId.name ("CUSTOMER" |
//   "DRIVER").
// - Session events use core/events.ts (React Native has no window).
// - A 403 must NOT clear the session.

export interface AuthContextType {
    user: AuthUser | null
    isAuthenticated: boolean
    isLoading: boolean
    isSessionInvalidated: boolean
    login: (body: { email: string, password: string }) => Promise<AuthUser>
    logout: () => Promise<void>
    confirmSessionInvalidated: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    // TODO: implement the provider
    void children

    throw new Error("not implemented")
}

export const useAuth = () => {
    const context = useContext(AuthContext)

    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider")
    }

    return context
}
