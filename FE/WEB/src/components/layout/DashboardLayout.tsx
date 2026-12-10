import { useEffect, useMemo, useState } from "react"
import { Outlet, useLocation, useNavigate } from "react-router-dom"
import { Menu, Store } from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import { buildOwnerMenus, buildRestaurantMenus, adminMenus, type SidebarItem } from "@/config/sidebar"
import { extractRestaurantId } from "@/utils/paths"
import { getMyRestaurants } from "@/services/restaurant.service"
import type { RestaurantListItem } from "@/types/domain/restaurant"
import { unwrapApiData } from "@/types/core"
import SidebarNav, { getSidebarGroupKey } from "./SidebarNav"
import UserMenu from "./UserMenu"
import ResultDialog from "@/components/common/ResultDialog"
import ConfirmDialog from "@/components/common/ConfirmDialog"
import RestaurantSwitcher from "./RestaurantSwitcher"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"

const DashboardLayout = () => {
    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const location = useLocation()
    const role = user?.roleId?.name
    const restaurantId = extractRestaurantId(location.pathname)
    const [ownRestaurant, setOwnRestaurant] = useState<RestaurantListItem | null>(null)
    const [isLoadingOwnRestaurant, setIsLoadingOwnRestaurant] = useState(role === "RESTAURANT")
    const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({})
    const [result, setResult] = useState({ isOpen: false, isSuccess: false, message: "" })
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
    const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false)
    const [isLoggingOut, setIsLoggingOut] = useState(false)

    useEffect(() => {
        if (role !== "RESTAURANT") { return }

        let isActive = true

        getMyRestaurants()
            .then((response) => {
                if (isActive) { setOwnRestaurant(unwrapApiData<RestaurantListItem[]>(response)[0] ?? null) }
            })
            .catch(() => {
                if (isActive) { setOwnRestaurant(null) }
            })
            .finally(() => {
                if (isActive) { setIsLoadingOwnRestaurant(false) }
            })

        return () => {
            isActive = false
        }
    }, [role])

    const ownRestaurantId = ownRestaurant?._id ?? ""

    const menus = useMemo(() => {
        if (role === "RESTAURANT") {
            return ownRestaurantId ? buildRestaurantMenus(ownRestaurantId, `/restaurant/${ownRestaurantId}`) : []
        }

        if (role !== "OWNER") {
            return role === "ADMIN" ? adminMenus : []
        }

        if (restaurantId) {
            return buildRestaurantMenus(restaurantId)
        }

        return buildOwnerMenus()
    }, [role, restaurantId, ownRestaurantId])

    useEffect(() => {
        if (role === "RESTAURANT" && !restaurantId && !isLoadingOwnRestaurant && ownRestaurantId) {
            navigate(`/restaurant/${ownRestaurantId}/overview`, { replace: true })
        }
    }, [role, restaurantId, isLoadingOwnRestaurant, ownRestaurantId, navigate])

    const allMenuItems = useMemo(() => menus.flatMap(collectItems), [menus])

    const activePath = useMemo(() => {
        let best = ""

        for (const item of allMenuItems) {
            const isMatch = location.pathname === item.path
                || location.pathname.startsWith(`${item.path}/`)

            if (isMatch && item.path.length > best.length) {
                best = item.path
            }
        }

        return best
    }, [allMenuItems, location.pathname])

    const isMenuExpanded = (key: string) => {
        if (expandedGroups[key] !== undefined) { return expandedGroups[key] }
        return true
    }

    const toggleMenu = (item: SidebarItem) => {
        const key = getSidebarGroupKey(item)
        setExpandedGroups((current) => ({
            ...current,
            [key]: !isMenuExpanded(key),
        }))
    }

    const handleLogout = async () => {
        setIsLoggingOut(true)
        try {
            await logout()
            navigate("/login", { replace: true })
        }
        catch {
            setIsLoggingOut(false)
            setIsLogoutConfirmOpen(false)
            setResult((current) => ({
                ...current,
                isOpen: true,
                isSuccess: false,
                message: "Không thể đăng xuất. Vui lòng thử lại.",
            }))
        }
    }

    const userName = user?.fullname || "Người dùng"
    const avatarUrl = user?.avatar

    return (
        <div className="flex h-screen overflow-hidden bg-background-base">
            <aside className="hidden w-56 shrink-0 flex-col overflow-hidden border-r border-sidebar-border bg-sidebar md:flex">
                <nav className="hide-scrollbar min-h-0 flex-1 space-y-1 overflow-y-auto p-3">
                    {role === "OWNER" && restaurantId && (
                        <div className="mb-2 border-b border-sidebar-border pb-3">
                            <RestaurantSwitcher activeRestaurantId={restaurantId} />
                        </div>
                    )}

                    {role === "RESTAURANT" && (
                        <div className="mb-2 border-b border-sidebar-border pb-3">
                            <div className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm text-sidebar-foreground">
                                <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-sidebar-primary/10 text-sidebar-primary">
                                    <Store size={16} />
                                </span>

                                <span className="min-w-0 flex-1 truncate font-medium">
                                    {isLoadingOwnRestaurant ? "Đang tải..." : ownRestaurant?.name ?? "Nhà hàng"}
                                </span>
                            </div>
                        </div>
                    )}

                    <SidebarNav
                        menus={menus}
                        activePath={activePath}
                        isExpanded={isMenuExpanded}
                        onToggle={toggleMenu}
                        highlightId={`${restaurantId || "root"}-desktop`}
                    />
                </nav>
            </aside>

            <div className="flex h-screen min-w-0 flex-1 flex-col overflow-hidden">
                <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border-default bg-background-surface px-3 sm:px-4">
                    <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
                        <SheetTrigger
                            render={
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="md:hidden"
                                    aria-label="Mở menu điều hướng"
                                >
                                    <Menu size={19} />
                                </Button>
                            }
                        />

                        <SheetContent side="left" className="w-72 gap-0 bg-sidebar p-0 sm:max-w-72">
                            <SheetTitle className="sr-only">Menu điều hướng</SheetTitle>

                            <nav className="hide-scrollbar min-h-0 flex-1 space-y-1 overflow-y-auto p-3">
                                {role === "RESTAURANT" && (
                                    <div className="mb-2 border-b border-sidebar-border pb-3">
                                        <div className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm text-sidebar-foreground">
                                            <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-sidebar-primary/10 text-sidebar-primary">
                                                <Store size={16} />
                                            </span>

                                            <span className="min-w-0 flex-1 truncate font-medium">
                                                {isLoadingOwnRestaurant ? "Đang tải..." : ownRestaurant?.name ?? "Nhà hàng"}
                                            </span>
                                        </div>
                                    </div>
                                )}

                                <SidebarNav
                                    menus={menus}
                                    activePath={activePath}
                                    isExpanded={isMenuExpanded}
                                    onToggle={toggleMenu}
                                    highlightId={`${restaurantId || "root"}-mobile`}
                                    onNavigate={() => setIsMobileMenuOpen(false)}
                                />
                            </nav>
                        </SheetContent>
                    </Sheet>

                    <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-sidebar-primary/15 text-sm font-bold text-sidebar-primary">
                        F
                    </span>
                    <span className="text-base font-bold text-foreground">Foodie</span>

                    <div className="flex-1" />

                    <UserMenu
                        name={userName}
                        role={role}
                        avatarUrl={avatarUrl}
                        onLogout={() => setIsLogoutConfirmOpen(true)}
                    />
                </header>

                <main className="hide-scrollbar min-h-0 min-w-0 flex-1 overflow-y-auto bg-background-base p-2.5 sm:p-3.5 lg:p-4">
                    {role === "RESTAURANT" && !restaurantId
                        ? (isLoadingOwnRestaurant
                            ? null
                            : <ResultDialog open onOpenChange={() => {}} isSuccess={false} message="Tài khoản của bạn chưa được liên kết với nhà hàng nào." />)
                        : <Outlet />}
                </main>
            </div>

            <ConfirmDialog
                open={isLogoutConfirmOpen}
                onOpenChange={setIsLogoutConfirmOpen}
                title="Đăng xuất"
                description="Bạn có chắc muốn đăng xuất khỏi hệ thống không?"
                confirmLabel="Đăng xuất"
                cancelLabel="Hủy"
                loading={isLoggingOut}
                onConfirm={() => handleLogout()}
            />

            <ResultDialog
                open={result.isOpen}
                onOpenChange={(open) => setResult((current) => ({ ...current, isOpen: open }))}
                isSuccess={result.isSuccess}
                message={result.message}
            />
        </div>
    )
}

function collectItems(item: SidebarItem): SidebarItem[] {
    return item.children?.length ? [item, ...item.children.flatMap(collectItems)] : [item]
}

export default DashboardLayout