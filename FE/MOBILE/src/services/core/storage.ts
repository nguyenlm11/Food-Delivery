// TODO: implement
//
// Implementation contract:
// - Native: expo-secure-store (Keychain / Keystore), key "fd.refreshToken"
// - Web: localStorage, key "fd.refreshToken" (expo-secure-store has no web impl)
// - Every successful refresh MUST call setRefreshToken with the NEW token.
//   The BE revokes the presented token on every use
//   (BE/src/services/auth.service.ts:125-129); presenting a revoked token
//   revokes the whole family (:132) and kills the session permanently.

export const getRefreshToken = async (): Promise<string | null> => {
    throw new Error("not implemented")
}

export const setRefreshToken = async (token: string): Promise<void> => {
    throw new Error("not implemented")
}

export const clearRefreshToken = async (): Promise<void> => {
    throw new Error("not implemented")
}
