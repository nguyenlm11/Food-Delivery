import { Stack } from "expo-router"

export default function ProfileLayout() {
    return (
        <Stack
            screenOptions={{
                headerShown: true,
            }}
        >
            <Stack.Screen name="index" options={{ title: "Tài khoản" }} />
            <Stack.Screen name="address" options={{ title: "Địa chỉ" }} />
            <Stack.Screen name="wallet" options={{ title: "Ví điện tử" }} />
        </Stack>
    )
}
