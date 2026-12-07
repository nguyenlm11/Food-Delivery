import api from "@/services/core/api"
import type { GetFoodsQuery } from "@/types/domain/food"

// Endpoints: GET /api/foods, GET /api/foods/:foodId
//
// Response của BE không type riêng — dùng `any`.

export const getFoods = (query: GetFoodsQuery = {}) => {
    return api.get("/foods", { params: query })
}

export const getFoodById = (foodId: string) => {
    return api.get(`/foods/${foodId}`)
}
