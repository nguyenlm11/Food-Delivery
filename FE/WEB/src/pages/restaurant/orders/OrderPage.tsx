import PageHeader from "@/components/common/PageHeader"
import ResultDialog from "@/components/common/ResultDialog"
import ActiveFilters from "@/components/table/ActiveFilters"
import DataTable from "@/components/table/DataTable"
import Filter from "@/components/table/Filter"
import Pagination from "@/components/table/Pagination"
import RowActions from "@/components/table/RowActions"
import Search from "@/components/table/Search"
import { Badge } from "@/components/ui/badge"
import useApiList from "@/hooks/useApiList"
import { unwrapApiData } from "@/types/core"
import { confirmOrder, getAllOrders } from "@/services/order.service"
import type { GetOrdersQuery, OrderFilterValues, OrderItem } from "@/types/domain/order"
import { formatDateTime } from "@/utils/dateFormat"
import { getErrorData, getLocalizedErrorMessage } from "@/services/core/error"
import { orderStatusConfig, paymentStatusConfig } from "@/config/status"
import { Check, Eye, ShoppingBag } from "lucide-react"
import { useState } from "react"
import { useParams } from "react-router-dom"

function OrderPage() {
    const { restaurantId } = useParams()
    const [result, setResult] = useState({ isOpen: false, isSuccess: true, message: "" })

    const { items: orders, pagination, isLoading, query, setQuery, searchInput, setSearchInput, handleSort, handleSearch, handlePageChange, handlePageSizeChange } =
        useApiList<OrderItem, GetOrdersQuery>({
            fetcher: getAllOrders,
            getItems: (response) => unwrapApiData<{ orders: OrderItem[] }>(response).orders,
            socketEvents: ["connect"],
            initialQuery: { limit: 10, page: 1, restaurantId },
            onError: (error) => {
                setResult({
                    isOpen: true,
                    isSuccess: false,
                    message: getLocalizedErrorMessage(getErrorData(error))
                })
            }
        })

    const handleApplyFilter = (values: OrderFilterValues) => {
        setQuery((current) => ({
            ...current,
            status: values.status === "all" ? undefined : values.status,
            paymentStatus: values.paymentStatus === "all" ? undefined : values.paymentStatus,
            page: 1
        }))
    }

    const handleRemoveFilter = (key: string) => {
        if (key === "search") {
            setSearchInput("")
        }
        setQuery((current) => ({
            ...current,
            [key]: undefined,
            page: 1
        }))
    }

    const handleConfirmOrder = async (orderId: string) => {
        try {
            await confirmOrder(orderId)
            setResult({
                isOpen: true,
                isSuccess: true,
                message: "Đã xác nhận đơn hàng."
            })
        }
        catch (error) {
            setResult({
                isOpen: true,
                isSuccess: false,
                message: getLocalizedErrorMessage(getErrorData(error))
            })
        }
    }

    const rows = orders.map((order) => {
        const status = orderStatusConfig[order.status]
        const payment = paymentStatusConfig[order.paymentStatus]
        return {
            id: order._id,
            cells: [
                <div>
                    <span className="block whitespace-nowrap font-bold text-foreground">{order.orderCode}</span>
                    <span className="block text-xs text-muted-foreground">{formatDateTime(order.createdAt)}</span>
                </div>,
                <div>
                    <span className="block whitespace-nowrap font-medium text-foreground">{order.recipientName || "—"}</span>
                    <span className="block text-xs text-muted-foreground">{order.recipientPhone || "—"}</span>
                </div>,
                <div>
                    <span className="block whitespace-nowrap text-foreground">{order.driverName || "Chưa có tài xế"}</span>
                    <span className="block text-xs text-muted-foreground">{order.driverPhone || "—"}</span>
                </div>,
                <div>
                    <span className="block whitespace-nowrap font-medium tabular-nums text-foreground">
                        {(order.totalAmount ?? 0).toLocaleString("vi-VN")}đ
                    </span>
                </div>,
                <div className="flex flex-col items-center gap-1">
                    <Badge tone={payment?.tone ?? "neutral"}>{payment?.label ?? order.paymentStatus}</Badge>
                    <span className="text-xs font-bold text-muted-foreground">{order.paymentMethod === "WALLET" ? "Ví" : "Tiền mặt"}</span>
                </div>,
                <div>
                    <Badge tone={status?.tone ?? "neutral"}>{status?.label ?? order.status}</Badge>
                </div>,
                <div>
                    <RowActions
                        actions={[
                            order.status === "PENDING" && {
                                label: "Xác nhận đơn",
                                icon: <Check className="size-4" />,
                                onClick: () => handleConfirmOrder(order._id)
                            },
                            {
                                label: "Xem chi tiết",
                                icon: <Eye className="size-4" />
                            }
                        ]}
                    />
                </div>
            ]
        }
    })

    return (
        <div className="flex h-full min-h-0 flex-col gap-3">
            <PageHeader
                title="Đơn hàng"
                description="Quản lý và theo dõi đơn hàng của quán"
            />

            <section className="flex flex-1 flex-col min-h-0 overflow-hidden  rounded-xl border bg-card">
                <div className="flex flex-col shrink-0 gap-3 border-b border-border-default p-4 lg: lg:flex-row lg:items-center">
                    <ActiveFilters
                        className="w-full lg:min-w-0 lg:flex-1"
                        filters={[
                            ...(query.search ? [{ key: "search", label: `Từ khóa: ${query.search}` }] : []),
                            ...(query.status ? [{ key: "status", label: `Trạng thái: ${orderStatusConfig[query.status]?.label ?? query.status}` }] : []),
                            ...(query.paymentStatus ? [{ key: "paymentStatus", label: `Thanh toán: ${paymentStatusConfig[query.paymentStatus]?.label ?? query.paymentStatus}` }] : [])
                        ]}
                        onRemove={handleRemoveFilter}
                    />

                    <div className="flex flex-col shrink-0 gap-1.5 sm:flex-row sm:items-center lg:w-[38%] lg:min-w-96">
                        <div className="min-w-0 flex-1">
                            <Search
                                value={searchInput}
                                onChange={setSearchInput}
                                placeholder="Tìm theo mã đơn, tên khách hàng..."
                                onSearch={handleSearch}
                            />
                        </div>

                        <Filter
                            values={{
                                status: query.status ?? "all",
                                paymentStatus: query.paymentStatus ?? "all"
                            }}
                            groups={[
                                {
                                    key: "status",
                                    label: "Trạng thái đơn",
                                    options: [
                                        { label: "Tất cả", value: "all" },
                                        { label: "Chờ xác nhận", value: "PENDING" },
                                        { label: "Đã xác nhận", value: "CONFIRMED" },
                                        { label: "Đang giao", value: "DELIVERING" },
                                        { label: "Đã giao", value: "DELIVERED" },
                                        { label: "Đã huỷ", value: "CANCELLED" }
                                    ]
                                },
                                {
                                    key: "paymentStatus",
                                    label: "Thanh toán",
                                    options: [
                                        { label: "Tất cả", value: "all" },
                                        { label: "Chờ thanh toán", value: "PENDING" },
                                        { label: "Đã thanh toán", value: "PAID" },
                                        { label: "Thất bại", value: "FAILED" },
                                        { label: "Đã hoàn tiền", value: "REFUNDED" }
                                    ]
                                }
                            ]}
                            onApply={handleApplyFilter}
                        />
                    </div>
                </div>

                <DataTable
                    headers={[
                        { label: "Mã đơn", className: "w-44", sortKey: "createdAt", sortOrder: query.sortBy === "createdAt" ? query.sortOrder : null, onSort: handleSort },
                        { label: "Khách hàng", className: "w-48 text-center" },
                        { label: "Tài xế", className: "w-44 text-center" },
                        { label: "Tổng tiền", className: "w-40 text-center", sortKey: "totalAmount", sortOrder: query.sortBy === "totalAmount" ? query.sortOrder : null, onSort: handleSort },
                        { label: "Thanh toán", className: "w-32 text-center" },
                        { label: "Trạng thái", className: "w-32 text-center", sortKey: "status", sortOrder: query.sortBy === "status" ? query.sortOrder : null, onSort: handleSort },
                        { label: "", className: "w-14" }
                    ]}
                    rows={rows}
                    isLoading={isLoading}
                    emptyMessage={query.search || query.status || query.paymentStatus ? "Không tìm thấy đơn hàng phù hợp" : "Chưa có đơn hàng nào"}
                    emptyDescription={query.search || query.status || query.paymentStatus ? "Thử xoá bộ lọc hoặc đổi từ khóa để xem thêm đơn hàng." : "Các đơn khách đặt sẽ hiện ở đây."}
                    emptyIcon={ShoppingBag}
                />

                {(pagination && orders.length > 0) && (
                    <Pagination
                        currentPage={pagination.page}
                        totalPages={pagination.totalPages}
                        totalItems={pagination.total}
                        pageSize={pagination.limit}
                        onPageChange={handlePageChange}
                        onPageSizeChange={handlePageSizeChange}
                    />
                )}
            </section>

            <ResultDialog
                open={result.isOpen}
                onOpenChange={(open) => setResult((current) => ({ ...current, isOpen: open }))}
                isSuccess={result.isSuccess}
                message={result.message}
            />
        </div>
    )
}

export default OrderPage