import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import DataTable from "@/components/table/DataTable"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { getMyRestaurants } from "@/services/restaurant.service"
import type { RestaurantListItem } from "@/types/domain/restaurant"
import { unwrapApiData, type  ApiResponse  } from "@/types/core"
import { buildOwnerResourcePath } from "@/utils/paths"
import { approvalStatusConfig, restaurantStatusConfig } from "@/config/status"
import { Plus, Store } from "lucide-react"
import PageHeader from "@/components/common/PageHeader"
import socket from "@/services/core/socket"

function RestaurantListPage() {
    const navigate = useNavigate()
    const [data, setData] = useState<ApiResponse<unknown> | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [reloadKey, setReloadKey] = useState(0)

    useEffect(() => {
        const loadData = async () => {
            try {
                const response = await getMyRestaurants()
                setData(response)
            }
            catch {
                setData(null)
            }
            finally {
                setIsLoading(false)
            }
        }
        loadData()
    }, [reloadKey])

    useEffect(() => {
        const handleReload = () => {
            setReloadKey((current) => current + 1)
        }

        socket.on("restaurant:created", handleReload)
        socket.on("restaurant:updated", handleReload)
        socket.on("restaurant:deleted", handleReload)
        socket.on("connect", handleReload)

        return () => {
            socket.off("restaurant:created", handleReload)
            socket.off("restaurant:updated", handleReload)
            socket.off("restaurant:deleted", handleReload)
            socket.off("connect", handleReload)
        }
    }, [])

    const restaurants = data ? unwrapApiData<RestaurantListItem[]>(data) : []

    const rows = restaurants.map((restaurant) => {
        const statusItem = restaurantStatusConfig[restaurant.status] ?? restaurantStatusConfig.INACTIVE
        const approvalItem = approvalStatusConfig[restaurant.approvalStatus] ?? approvalStatusConfig.PENDING
        return {
            id: restaurant._id,
            cells: [
                <div className="flex items-center gap-3">
                    <Avatar className="size-8 shrink-0">
                        {restaurant.logoImage && <AvatarImage src={restaurant.logoImage} alt={restaurant.name} />}
                        <AvatarFallback name={restaurant.name}>{(restaurant.name ?? "?").trim().charAt(0).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                        <span className="block whitespace-nowrap font-medium text-foreground">{restaurant.name}</span>
                        <span className="block max-w-64 truncate whitespace-nowrap text-xs text-muted-foreground">{restaurant.address}</span>
                    </div>
                </div>,
                <span className="block whitespace-nowrap text-muted-foreground">{restaurant.phone}</span>,
                <span className="block whitespace-nowrap text-muted-foreground">{restaurant.openTime} - {restaurant.closeTime}</span>,
                <Badge tone={statusItem.tone}>{statusItem.label}</Badge>,
                <Badge tone={approvalItem.tone}>{approvalItem.label}</Badge>,
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate(buildOwnerResourcePath(restaurant._id, "overview"))}
                >
                    Quản lý
                </Button>
            ]
        }
    })

    return (
        <div className="flex h-full min-h-0 flex-col gap-3">
            <PageHeader
                title="Quán ăn của tôi"
                description="Chọn một quán ăn để quản lý thực đơn, món ăn, nhóm tùy chọn và mã giảm giá."
                action={
                    <Button onClick={() => navigate("/owner/restaurants/create")}>
                        <Plus className="size-4" /> Đăng ký quán mới
                    </Button>
                }
            />

            < section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border bg-card" >
                <DataTable
                    headers={[
                        { label: "Tên quán", className: "w-58" },
                        { label: "Số điện thoại", className: "w-28 text-center" },
                        { label: "Giờ mở cửa", className: "w-28 text-center" },
                        { label: "Trạng thái", className: "w-28 text-center" },
                        { label: "Duyệt", className: "w-28 text-center" },
                        { label: "", className: "w-28 text-center" }
                    ]}
                    rows={rows}
                    isLoading={isLoading}
                    emptyMessage="Chưa có quán ăn nào"
                    emptyDescription="Tạo quán ăn đầu tiên để bắt đầu quản lý thực đơn."
                    emptyIcon={Store}
                />
            </section >
        </div >
    )
}

export default RestaurantListPage
