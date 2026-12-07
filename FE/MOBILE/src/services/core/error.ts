import type { ApiError } from "@/types/core"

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

// Vietnamese messages for the error codes the mobile app can actually hit.
// The full catalogue lives in FE/WEB/src/services/core/error.ts — keep both
// apps in sync when adding a code here.
const errorMessageMap: Record<string, string> = {
    AUTH_INVALID_CREDENTIALS: "Email hoặc mật khẩu không chính xác.",
    AUTH_EMAIL_NOT_VERIFIED: "Vui lòng xác thực email trước khi đăng nhập.",
    AUTH_ACCOUNT_FORBIDDEN: "Tài khoản không có quyền đăng nhập.",
    AUTH_ROLE_NOT_ALLOWED: "Tài khoản này không được phép đăng nhập trên ứng dụng di động.",
    AUTH_REQUIRED_FIELDS: "Vui lòng điền đầy đủ thông tin bắt buộc.",
    AUTH_REFRESH_TOKEN_INVALID: "Phiên làm mới không hợp lệ hoặc đã hết hạn. Vui lòng đăng nhập lại.",
    AUTH_REFRESH_TOKEN_MISSING: "Thiếu phiên làm mới.",
    AUTH_REFRESH_TOKEN_REUSED: "Vì lý do bảo mật, phiên đăng nhập của bạn không còn hợp lệ. Vui lòng đăng nhập lại.",
    AUTH_ACCESS_TOKEN_EXPIRED: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
    AUTHENTICATION_REQUIRED: "Vui lòng đăng nhập để tiếp tục.",
    AUTHORIZATION_FORBIDDEN: "Bạn không có quyền thực hiện thao tác này.",
    TOO_MANY_REQUESTS: "Bạn gửi quá nhiều yêu cầu. Vui lòng thử lại sau.",
    INTERNAL_SERVER_ERROR: "Đã xảy ra lỗi máy chủ. Vui lòng thử lại sau.",
}

export const getLocalizedErrorMessage = (error: unknown): string => {
    const data = getErrorData(error)

    if (data?.code && errorMessageMap[data.code]) {
        return errorMessageMap[data.code]
    }

    return data?.message || "Đã xảy ra lỗi. Vui lòng thử lại."
}
