// TODO: wire to runtime config once EXPO_PUBLIC_* env is provisioned
// NOTE: use `||` not `??` — EXPO_PUBLIC_* vars are inlined at build time,
// so an unset var becomes the empty string, which `??` would not catch.
const API_URL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:8080"

export const SOCKET_URL = process.env.EXPO_PUBLIC_SOCKET_URL || API_URL

export { API_URL }
