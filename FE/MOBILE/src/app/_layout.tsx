import "../global.css"
import { DefaultTheme, Stack, ThemeProvider } from "expo-router"
import { GestureHandlerRootView } from "react-native-gesture-handler"
import { KeyboardProvider } from "react-native-keyboard-controller"
import AppBackground from "../shared/components/app-background"

// Nền của navigator mặc định là trắng đục nên sẽ che mất AppBackground phía sau.
// Đặt background trong suốt để nền chung (màu warm + các vòng tròn) hiện ra ở mọi screen.
const TRANSPARENT_THEME = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: "transparent" },
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <KeyboardProvider>
        <ThemeProvider value={TRANSPARENT_THEME}>
          <AppBackground>
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: "transparent" },
              }}
            />
          </AppBackground>
        </ThemeProvider>
      </KeyboardProvider>
    </GestureHandlerRootView>
  )
}
