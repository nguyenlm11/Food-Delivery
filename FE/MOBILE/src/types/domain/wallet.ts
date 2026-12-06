import type { Pagination } from "@/types/core"

export type WalletTransactionType = "TOPUP" | "PAYMENT" | "REFUND"

export type WalletTransactionStatus = "PENDING" | "SUCCESS" | "FAILED"

// There is no BE/src/interfaces/wallet.interface.ts — the shapes come from
// BE/src/models/wallet.model.ts.
export interface Wallet {
    _id: string
    userId: string
    balance: number
    createdAt: string
    updatedAt: string
}

export interface WalletTransaction {
    _id: string
    walletId: string
    type: WalletTransactionType
    amount: number
    balanceBefore: number | null
    balanceAfter: number | null
    status: WalletTransactionStatus
    transactionRef: string
    createdAt: string
    updatedAt: string
}

export interface TopUpWalletBody {
    amount: number
}
