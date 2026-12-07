import api from "@/services/core/api"
import type { GetMenusQuery } from "@/types/domain/menu"

// Endpoints: GET /api/menus
//
// Response của BE không type riêng — dùng `any`.

export const getMenus = (query: GetMenusQuery = {}) => {
    return api.get("/menus", { params: query })
}
