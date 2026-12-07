import * as SecureStore from "expo-secure-store"
import { Platform } from "react-native"

// The refresh token is the only credential persisted on the device.
// The access token stays in memory (see core/token.ts).
//
// Native: expo-secure-store (Keychain / Keystore).
// Web: localStorage — expo-secure-store has no web implementation
// (its web build is an empty module).
const REFRESH_TOKEN_KEY = "fd.refreshToken"

const isWeb = Platform.OS === "web"

export const getRefreshToken = async () => {
    if (isWeb) {
        return globalThis.localStorage?.getItem(REFRESH_TOKEN_KEY) ?? null
    }

    return await SecureStore.getItemAsync(REFRESH_TOKEN_KEY)
}

export const setRefreshToken = async (token: string) => {
    if (isWeb) {
        globalThis.localStorage?.setItem(REFRESH_TOKEN_KEY, token)
        return
    }

    await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, token)
}

export const clearRefreshToken = async () => {
    if (isWeb) {
        globalThis.localStorage?.removeItem(REFRESH_TOKEN_KEY)
        return
    }

    await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY)
}
