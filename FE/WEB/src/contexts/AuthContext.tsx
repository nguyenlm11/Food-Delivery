import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode, } from "react"
import { login, logout as logoutRequest, refreshAccessToken, getMe } from "@/services/auth.service"
import { setAccessToken } from "@/services/core/token"
import { connectSocket, disconnectSocket } from "@/services/core/socket"
import { getErrorData } from "@/utils/errorDictionary"
import type { LoginBody } from "../types/auth.type"

interface AuthUser {
    fullname?: string
    email?: string
    avatar?: string
    roleId?: { name?: string }
}

interface AuthContextType {
    user: any
    isAuthenticated: boolean
    isLoading: boolean
    isSessionInvalidated: boolean
    login: (body: LoginBody) => Promise<AuthUser>
    logout: () => Promise<void>
    confirmSessionInvalidated: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<any>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [isSessionInvalidated, setIsSessionInvalidated] = useState(false)
    //Chặn gọi logout 2 lần khi user bấm nút đồng thời AlertDialog tự đóng.
    const isCleaningRef = useRef(false)

    const isAuthenticated = user !== null

    const clearSession = useCallback(() => {
        disconnectSocket()
        setAccessToken(null)
        setUser(null)
    }, [])

    const loadUser = useCallback(async (accessToken: string): Promise<AuthUser> => {
        setAccessToken(accessToken)
        const response = await getMe()
        setUser(response.data)
        connectSocket()
        return response.data
    }, [])

    const handleLogin = async (body: LoginBody): Promise<AuthUser> => {
        const response = await login(body)
        const accessToken = response.data.accessToken
        return await loadUser(accessToken)
    }

    const logout = async () => {
        await logoutRequest()
        clearSession()
    }

    const confirmSessionInvalidated = useCallback(async () => {
        //BE đã revoke family khi phát hiện reuse, nhưng vẫn gọi logout để xoá cookie
        //(cookie HttpOnly chỉ BE mới clear được) tránh modal hiện lại lần sau.
        if (isCleaningRef.current) {
            return
        }

        isCleaningRef.current = true

        try {
            await logoutRequest()
        }
        catch {
            //Bỏ qua lỗi mạng, state FE vẫn phải được dọn.
        }

        clearSession()
        setIsSessionInvalidated(false)
    }, [clearSession])

    useEffect(() => {
        const handleSessionExpired = () => {
            clearSession()
        }

        const handleSessionInvalidated = () => {
            isCleaningRef.current = false
            clearSession()
            setIsSessionInvalidated(true)
        }

        window.addEventListener("auth:session-expired", handleSessionExpired)
        window.addEventListener("auth:session-invalidated", handleSessionInvalidated)

        const restoreSession = async () => {
            try {
                const response = await refreshAccessToken()
                const accessToken = response.data.accessToken

                if (!accessToken) {
                    clearSession()
                    return
                }

                await loadUser(accessToken)
            }
            catch (error) {
                if (getErrorData(error)?.code === "AUTH_REFRESH_TOKEN_REUSED") {
                    isCleaningRef.current = false
                    clearSession()
                    setIsSessionInvalidated(true)
                }
                else {
                    clearSession()
                }
            }
            finally {
                setIsLoading(false)
            }
        }

        void restoreSession()

        return () => {
            window.removeEventListener("auth:session-expired", handleSessionExpired)
            window.removeEventListener("auth:session-invalidated", handleSessionInvalidated)
            disconnectSocket()
        }
    }, [loadUser, clearSession])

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
