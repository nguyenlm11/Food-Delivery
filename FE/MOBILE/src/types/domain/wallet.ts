export type WalletTransactionType = "TOPUP" | "PAYMENT" | "REFUND"

export type WalletTransactionStatus = "PENDING" | "SUCCESS" | "FAILED"

export interface TopUpWalletBody {
    amount: number
}

// Response của BE không type riêng — dùng `any`.
