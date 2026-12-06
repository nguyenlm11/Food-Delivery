// TODO: implement
//
// React Native has no window.dispatchEvent, so the session events from
// FE/WEB/src/services/core/api.ts need a local emitter.
//
// Event names used by the app:
// - "auth:session-expired"    — access token could not be refreshed
// - "auth:session-invalidated" — refresh token was reused / missing / invalid

type Handler = () => void

const handlers = new Map<string, Set<Handler>>()

export const emitAppEvent = (name: string): void => {
    handlers.get(name)?.forEach((handler) => handler())
}

export const onAppEvent = (name: string, handler: Handler): (() => void) => {
    const set = handlers.get(name) ?? new Set<Handler>()

    set.add(handler)
    handlers.set(name, set)

    return () => {
        set.delete(handler)
    }
}
