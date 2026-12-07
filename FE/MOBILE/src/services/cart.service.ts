import api from "@/services/core/api"
import type { CreateCartBody } from "@/types/domain/cart"

// Endpoints: POST /api/carts, GET /api/carts, DELETE /api/carts,
//            DELETE /api/carts/:itemId
//
// Response của BE không type riêng — dùng `any`.

export const addCartItem = (body: CreateCartBody) => {
    return api.post("/carts", body)
}

export const getCart = (restaurantId?: string) => {
    return api.get("/carts", { params: { restaurantId } })
}

export const clearCart = (restaurantId?: string) => {
    return api.delete("/carts", { params: { restaurantId } })
}

export const removeCartItem = (itemId: string) => {
    return api.delete(`/carts/${itemId}`)
}
