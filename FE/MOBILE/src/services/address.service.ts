import type { AxiosResponse } from "axios"

import api from "@/services/core/api"
import type { Address, AddressListResponse, CreateAddressBody, GetAddressesQuery, UpdateAddressBody } from "@/types/domain/address"

// Endpoints: POST /api/addresses, GET /api/addresses/me,
//            PATCH /api/addresses/:addressId,
//            PATCH /api/addresses/:addressId/default,
//            DELETE /api/addresses/:addressId

export const createAddress = (body: CreateAddressBody): Promise<AxiosResponse<{ data: Address }>> => {
    return api.post("/addresses", body)
}

export const getMyAddresses = (query: GetAddressesQuery = {}): Promise<AxiosResponse<AddressListResponse>> => {
    return api.get("/addresses/me", { params: query })
}

export const updateAddress = (addressId: string, body: UpdateAddressBody): Promise<AxiosResponse<{ data: Address }>> => {
    return api.patch(`/addresses/${addressId}`, body)
}

export const setDefaultAddress = (addressId: string): Promise<AxiosResponse<{ data: Address }>> => {
    return api.patch(`/addresses/${addressId}/default`)
}

export const deleteAddress = (addressId: string): Promise<AxiosResponse<unknown>> => {
    return api.delete(`/addresses/${addressId}`)
}
