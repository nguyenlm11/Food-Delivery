import api from "@/services/core/api"
import type { CreateAddressBody, GetAddressesQuery, UpdateAddressBody } from "@/types/domain/address"

// Endpoints: POST /api/addresses, GET /api/addresses/me,
//            PATCH /api/addresses/:addressId,
//            PATCH /api/addresses/:addressId/default,
//            DELETE /api/addresses/:addressId
//
// Response của BE không type riêng — dùng `any`.

export const createAddress = (body: CreateAddressBody) => {
    return api.post("/addresses", body)
}

export const getMyAddresses = (query: GetAddressesQuery = {}) => {
    return api.get("/addresses/me", { params: query })
}

export const updateAddress = (addressId: string, body: UpdateAddressBody) => {
    return api.patch(`/addresses/${addressId}`, body)
}

export const setDefaultAddress = (addressId: string) => {
    return api.patch(`/addresses/${addressId}/default`)
}

export const deleteAddress = (addressId: string) => {
    return api.delete(`/addresses/${addressId}`)
}
