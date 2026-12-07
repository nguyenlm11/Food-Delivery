import { Stack } from "expo-router"

export default function CartLayout() {
    return (
        <Stack
            screenOptions={{
                headerShown: true,
            }}
        >
            <Stack.Screen name="index" options={{ title: "Giỏ hàng" }} />
            <Stack.Screen name="checkout" options={{ title: "Thanh toán" }} />
        </Stack>
    )
}
