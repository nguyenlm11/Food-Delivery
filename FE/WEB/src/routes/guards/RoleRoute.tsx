import { Navigate, Outlet } from "react-router-dom"
import { useAuth } from "@/contexts/AuthContext"

interface RoleRouteProps {
    allowedRoles: string[]
}

const RoleRoute = ({ allowedRoles }: RoleRouteProps) => {
    const { user, isAuthenticated } = useAuth()

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />
    }

    const role = user?.roleId?.name

    if (!role || !allowedRoles.includes(role)) {
        return <Navigate to="/" replace />
    }

    return <Outlet />
}

export default RoleRoute