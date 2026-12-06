import type { AxiosResponse } from "axios"

import api from "@/services/core/api"
import type { GetRestaurantsQuery, Restaurant, RestaurantListResponse } from "@/types/domain/restaurant"

// Endpoints: GET /api/restaurants, GET /api/restaurants/:restaurantId

export const getRestaurants = (query: GetRestaurantsQuery = {}): Promise<AxiosResponse<RestaurantListResponse>> => {
    return api.get("/restaurants", { params: query })
}

export const getRestaurantById = (restaurantId: string): Promise<AxiosResponse<{ data: Restaurant }>> => {
    return api.get(`/restaurants/${restaurantId}`)
}
