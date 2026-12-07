import { useEffect } from "react"
import { router } from "expo-router"

import Loading from "@/components/common/Loading"
import { useAuth } from "@/contexts/AuthContext"

export default function IndexScreen() {
    const { isAuthenticated, isLoading, user } = useAuth()

    useEffect(() => {
        if (isLoading) {
            return
        }

        if (!isAuthenticated) {
            router.replace("/login")
            return
        }

        router.replace(user?.roleId?.name === "DRIVER" ? "/driver" : "/home")
    }, [isLoading, isAuthenticated, user])

    if (isLoading) {
        return <Loading fullScreen label="Đang khôi phục phiên đăng nhập..." />
    }

    return <Loading fullScreen label="Đang chuyển hướng..." />
}
