import type { GetCustomersQuery } from "@/types/domain/customer"
import type { ApiResponse } from "@/types/core"
import api from "./core/api"

export const getAllCustomers = async (query: GetCustomersQuery) => {
    const response = await api.get<ApiResponse<unknown>>("/customers", { params: query })
    return response.data
}
