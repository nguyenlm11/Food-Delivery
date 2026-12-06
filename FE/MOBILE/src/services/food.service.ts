import type { AxiosResponse } from "axios"

import api from "@/services/core/api"
import type { Food, FoodListResponse, GetFoodsQuery } from "@/types/domain/food"

// Endpoints: GET /api/foods, GET /api/foods/:foodId
//
// restaurantId is REQUIRED for non-ADMIN callers
// (BE/src/controllers/food.controller.ts:52).

export const getFoods = (query: GetFoodsQuery = {}): Promise<AxiosResponse<FoodListResponse>> => {
    return api.get("/foods", { params: query })
}

export const getFoodById = (foodId: string): Promise<AxiosResponse<{ data: Food }>> => {
    return api.get(`/foods/${foodId}`)
}
