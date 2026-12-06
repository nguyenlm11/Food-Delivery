// TODO: implement for v2 (driver).
//
// Foreground GPS only in v1. The original implementation lives in the
// deleted FE/MOBILE/App.tsx (git history: commit 6ed4cb6) and can be
// recovered from there.
//
// Must be gated on role === "DRIVER": the BE only handles
// "driver:location:update" on driver sockets
// (BE/src/sockets/driver.socket.ts:33).

export interface UseLocationTrackingResult {
    tracking: boolean
    latitude: number | null
    longitude: number | null
    accuracy: number | null
    error: string | undefined
    start: () => Promise<void>
    stop: () => Promise<void>
}

export const useLocationTracking = (enabled: boolean): UseLocationTrackingResult => {
    void enabled

    throw new Error("not implemented")
}
