import api from "@/services/core/api"
import type { TopUpWalletBody } from "@/types/domain/wallet"

// Endpoints: GET /api/wallets/me, GET /api/wallets/transactions,
//            POST /api/wallets/top-up
//
// GET /api/wallets/transactions returns a bare array (no pagination object).
//
// Response của BE không type riêng — dùng `any`.

export const getWallet = () => {
    return api.get("/wallets/me")
}

export const getWalletTransactions = () => {
    return api.get("/wallets/transactions")
}

export const topUpWallet = (body: TopUpWalletBody) => {
    return api.post("/wallets/top-up", body)
}
