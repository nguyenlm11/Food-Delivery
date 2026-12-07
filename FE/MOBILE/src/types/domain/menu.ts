export type MenuStatus = "ACTIVE" | "INACTIVE" | "DELETED"

export interface GetMenusQuery {
    restaurantId?: string
    status?: MenuStatus
    page?: string | number
    limit?: string | number
}

// Response của BE không type riêng — dùng `any`.
//
// Lưu ý khi đọc menu: `foods` trong response của GET /api/menus bị cắt
// còn 3 món đầu (BE/src/services/menu.service.ts:166). Muốn lấy đầy đủ
// thì gọi GET /api/foods?restaurantId= rồi group theo menuId.
