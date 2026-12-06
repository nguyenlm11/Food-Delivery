import "react-native-gesture-handler"

import { Stack } from "expo-router"
import { GestureHandlerRootView } from "react-native-gesture-handler"
import { SafeAreaProvider } from "react-native-safe-area-context"

import { AuthProvider } from "@/contexts/AuthContext"

// Pin the entry route to the session gate so a deep link cannot bypass it.
export const unstable_settings = {
    initialRouteName: "index",
}

export default function RootLayout() {
    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <SafeAreaProvider>
                <AuthProvider>
                    <Stack />
                </AuthProvider>
            </SafeAreaProvider>
        </GestureHandlerRootView>
    )
}
