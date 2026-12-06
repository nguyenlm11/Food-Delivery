import type { AxiosResponse } from "axios"

import api from "@/services/core/api"
import type { GetMenusQuery, MenuListResponse } from "@/types/domain/menu"

// Endpoints: GET /api/menus?restaurantId=
//
// NOTE: the populated `foods` array is truncated to 3 entries per menu
//       (BE/src/services/menu.service.ts:166). For a full menu, call
//       food.service.getFoods({ restaurantId }) and group by menuId.

export const getMenus = (query: GetMenusQuery = {}): Promise<AxiosResponse<MenuListResponse>> => {
    return api.get("/menus", { params: query })
}
