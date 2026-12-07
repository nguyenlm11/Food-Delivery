import { type ReactNode } from "react"
import { ScrollView, View } from "react-native"

// TODO: implement screen container (safe area, background, optional scroll)

interface ScreenProps {
    children: ReactNode
    scroll?: boolean
    refreshing?: boolean
    onRefresh?: () => void
}

export default function Screen({ children, scroll = false }: ScreenProps) {
    if (scroll) {
        return (
            <ScrollView style={{ flex: 1 }}>
                {children}
            </ScrollView>
        )
    }

    return <View style={{ flex: 1 }}>{children}</View>
}
