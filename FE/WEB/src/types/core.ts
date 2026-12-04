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
