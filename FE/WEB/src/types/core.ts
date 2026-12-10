export type Action = "approve" | "reject" | "delete" | "hide" | "restore" | "restoreDeleted" | "block" | "unblock"

export interface ActionTarget {
    id: string
    name: string
    action: Action
    title: string
}

export interface ActionConfig {
    description: string
    message: string
    reasonLabel?: string
}

export interface BackendErrorResponse {
    success: false
    code: string
    message: string
    data: unknown
}

export interface ApiResponse<T> {
    message: string
    data: T
}

export function unwrapApiData<T>(response: ApiResponse<unknown>): T {
    return response.data as T
}

export interface Pagination {
    page: number
    limit: number
    total: number
    totalPages: number
}
