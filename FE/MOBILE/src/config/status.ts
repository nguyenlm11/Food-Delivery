export type StatusItem = {
    label: string
    tone: "success" | "warning" | "error" | "neutral" | "brand" | "info"
}

// Labels are copied verbatim from FE/WEB/src/config/status.ts — the two
// apps must not drift on wording.
export const orderStatusConfig: Record<string, StatusItem> = {
    PENDING: { label: "Chờ xác nhận", tone: "warning" },
    CONFIRMED: { label: "Đã xác nhận", tone: "info" },
    DELIVERING: { label: "Đang giao hàng", tone: "brand" },
    DELIVERED: { label: "Đã giao hàng", tone: "success" },
    CANCELLED: { label: "Đã huỷ", tone: "error" }
}

export const paymentStatusConfig: Record<string, StatusItem> = {
    PENDING: { label: "Chờ thanh toán", tone: "warning" },
    PAID: { label: "Đã thanh toán", tone: "success" },
    FAILED: { label: "Thanh toán thất bại", tone: "error" },
    REFUNDED: { label: "Đã hoàn tiền", tone: "neutral" }
}

export const paymentMethodConfig: Record<string, StatusItem> = {
    WALLET: { label: "Ví điện tử", tone: "info" },
    CASH: { label: "Tiền mặt", tone: "neutral" }
}

export const restaurantStatusConfig: Record<string, StatusItem> = {
    ACTIVE: { label: "Hoạt động", tone: "success" },
    INACTIVE: { label: "Không hoạt động", tone: "warning" },
    CLOSED: { label: "Đã đóng cửa", tone: "neutral" },
    DELETED: { label: "Đã xóa", tone: "error" }
}

export const foodStatusConfig: Record<string, StatusItem> = {
    ACTIVE: { label: "Đang bán", tone: "success" },
    INACTIVE: { label: "Tạm ngừng", tone: "warning" },
    DELETED: { label: "Đã xóa", tone: "error" }
}

export const addressLabelConfig: Record<string, StatusItem> = {
    HOME: { label: "Nhà", tone: "info" },
    OFFICE: { label: "Văn phòng", tone: "neutral" }
}
