export interface BackendErrorResponse {
    message: string
    code?: string
}

export interface ApiError {
    code?: string
    message: string
    status?: number
}

export interface Pagination {
    page: number
    limit: number
    total: number
    totalPages: number
}
