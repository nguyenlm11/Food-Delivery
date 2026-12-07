// Access token lives in memory only — it must not reach a device backup.
// The refresh token in secure storage is enough to restore the session.
let accessToken: string | null = null

export const setAccessToken = (token: string | null) => {
    accessToken = token
}

export const getAccessToken = () => accessToken
