
import { createContext, useContext, useCallback, type ReactNode } from "react"
import { useFocusEffect } from "expo-router"
import { useAnimatedScrollHandler, useSharedValue, type SharedValue } from "react-native-reanimated"

const TabVisibilityContext = createContext<SharedValue<boolean> | null>(null)

export const CustomerTabVisibilityProvider = ({
    children,
}: {
    children: ReactNode
}) => {
    const hidden = useSharedValue(false)

    return (
        <TabVisibilityContext.Provider value={hidden}>
            {children}
        </TabVisibilityContext.Provider>
    )
}

export const useCustomerTabVisibility = () => {
    const hidden = useContext(TabVisibilityContext)

    if (!hidden) {
        throw new Error("CustomerTabVisibilityProvider is missing")
    }

    return hidden
}

export const useCustomerTabScroll = () => {
    const hidden = useCustomerTabVisibility()
    const active = useSharedValue(false)
    const previousY = useSharedValue(-1)
    const distance = useSharedValue(0)

    useFocusEffect(
        useCallback(() => {
            active.set(true)
            previousY.set(-1)
            distance.set(0)
            hidden.set(false)

            return () => {
                active.set(false)
                hidden.set(false)
            }
        }, [active, previousY, distance, hidden])
    )

    return useAnimatedScrollHandler({
        onScroll: (event) => {
            if (!active.get()) return

            const maxY = Math.max(
                0,
                event.contentSize.height - event.layoutMeasurement.height
            )

            const y = Math.max(
                0,
                Math.min(event.contentOffset.y, maxY)
            )

            if (y <= 0) {
                hidden.set(false)
                distance.set(0)
                previousY.set(y)
                return
            }

            if (previousY.get() < 0) {
                previousY.set(y)
                return
            }

            const delta = y - previousY.get()
            previousY.set(y)

            if (delta === 0) return

            const accumulated = distance.get()

            const changedDirection =
                (delta > 0 && accumulated < 0) ||
                (delta < 0 && accumulated > 0)

            const nextDistance = changedDirection
                ? delta
                : accumulated + delta

            distance.set(nextDistance)

            if (Math.abs(nextDistance) >= 12) {
                hidden.set(nextDistance > 0)
                distance.set(0)
            }
        },
    })
}
