import api from "@/services/core/api"
import type { GetRestaurantsQuery } from "@/types/domain/restaurant"

// Endpoints: GET /api/restaurants, GET /api/restaurants/:restaurantId
//
// Response của BE không type riêng — dùng `any`.

export const getRestaurants = (query: GetRestaurantsQuery = {}) => {
    return api.get("/restaurants", { params: query })
}

export const getRestaurantById = (restaurantId: string) => {
    return api.get(`/restaurants/${restaurantId}`)
}
