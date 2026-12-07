import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react"
import { getMe, login as loginRequest, logout as logoutRequest, refreshAccessToken } from "@/services/auth.service"
import { getErrorData } from "@/services/core/error"
import { onAppEvent } from "@/services/core/events"
import { connectSocket, disconnectSocket } from "@/services/core/socket"
import { clearRefreshToken, getRefreshToken, setRefreshToken } from "@/services/core/storage"
import { setAccessToken } from "@/services/core/token"
import type { LoginBody } from "@/types/domain/auth"

export interface AuthContextType {
    user: any
    isAuthenticated: boolean
    isLoading: boolean
    isSessionInvalidated: boolean
    login: (body: LoginBody) => Promise<any>
    logout: () => Promise<void>
    confirmSessionInvalidated: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const clearSession = (setUser: (user: any) => void) => {
    disconnectSocket()
    setAccessToken(null)
    setUser(null)
}

const loadUser = async (accessToken: string, setUser: (user: any) => void) => {
    setAccessToken(accessToken)
    const response = await getMe()
    setUser(response.data.data)
    connectSocket()
    return response.data.data
}

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<any>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [isSessionInvalidated, setIsSessionInvalidated] = useState(false)
    const isCleaningRef = useRef(false)

    const isAuthenticated = user !== null

    const handleLogin = async (body: LoginBody) => {
        const response = await loginRequest(body)
        const { accessToken, refreshToken } = response.data.data

        if (refreshToken) {
            await setRefreshToken(refreshToken)
        }

        return await loadUser(accessToken, setUser)
    }

    const logout = async () => {
        const refreshToken = await getRefreshToken()

        try {
            if (refreshToken) {
                await logoutRequest(refreshToken)
            }
        }
        catch {

        }

        await clearRefreshToken()
        clearSession(setUser)
    }

    const confirmSessionInvalidated = async () => {
        if (isCleaningRef.current) {
            return
        }

        isCleaningRef.current = true

        try {
            const refreshToken = await getRefreshToken()

            if (refreshToken) {
                await logoutRequest(refreshToken)
            }
        }
        catch {

        }

        await clearRefreshToken()
        clearSession(setUser)
        setIsSessionInvalidated(false)
    }

    useEffect(() => {
        const handleSessionExpired = () => {
            clearSession(setUser)
        }

        const handleSessionInvalidated = () => {
            isCleaningRef.current = false
            clearSession(setUser)
            setIsSessionInvalidated(true)
        }

        const unsubscribeExpired = onAppEvent("auth:session-expired", handleSessionExpired)
        const unsubscribeInvalidated = onAppEvent("auth:session-invalidated", handleSessionInvalidated)

        const restoreSession = async () => {
            try {
                const refreshToken = await getRefreshToken()

                if (!refreshToken) {
                    clearSession(setUser)
                    return
                }

                const response = await refreshAccessToken(refreshToken)
                const { accessToken, refreshToken: newRefreshToken } = response.data.data

                if (!accessToken) {
                    clearSession(setUser)
                    return
                }

                if (newRefreshToken) {
                    await setRefreshToken(newRefreshToken)
                }

                await loadUser(accessToken, setUser)
            }
            catch (error) {
                if (getErrorData(error)?.code === "AUTH_REFRESH_TOKEN_REUSED") {
                    await clearRefreshToken()
                    isCleaningRef.current = false
                    clearSession(setUser)
                    setIsSessionInvalidated(true)
                }
                else {
                    await clearRefreshToken()
                    clearSession(setUser)
                }
            }
            finally {
                setIsLoading(false)
            }
        }

        void restoreSession()

        return () => {
            unsubscribeExpired()
            unsubscribeInvalidated()
            disconnectSocket()
        }
    }, [])

    return (
        <AuthContext.Provider
            value={{
                user,
                isAuthenticated,
                isLoading,
                isSessionInvalidated,
                login: handleLogin,
                logout,
                confirmSessionInvalidated,
            }}
        >
            {children}
        </AuthContext.Provider>
    )
}

export const useAuth = () => {
    const context = useContext(AuthContext)

    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider")
    }

    return context
}
