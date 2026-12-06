import type { ApiError } from "@/types/core"

// TODO: implement
//
// Reads error.response.data and returns { code, message, status }.
// The BE error shape is { message, code } (BE/src/errors/AppError.ts).

export const getErrorData = (error: unknown): ApiError | undefined => {
    const response = (error as { response?: { status?: number, data?: { message?: string, code?: string } } })?.response

    if (!response) {
        return undefined
    }

    return {
        code: response.data?.code,
        message: response.data?.message ?? "Something went wrong!",
        status: response.status,
    }
}
