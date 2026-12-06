import type { AxiosResponse } from "axios"

import api from "@/services/core/api"
import type { TopUpWalletBody, Wallet, WalletTransaction } from "@/types/domain/wallet"

// Endpoints: GET /api/wallets/me, GET /api/wallets/transactions,
//            POST /api/wallets/top-up
//
// GET /api/wallets/transactions returns a bare array (no pagination object).

export const getWallet = (): Promise<AxiosResponse<{ data: Wallet }>> => {
    return api.get("/wallets/me")
}

export const getWalletTransactions = (): Promise<AxiosResponse<{ data: WalletTransaction[] }>> => {
    return api.get("/wallets/transactions")
}

export const topUpWallet = (body: TopUpWalletBody): Promise<AxiosResponse<{ data: WalletTransaction }>> => {
    return api.post("/wallets/top-up", body)
}
