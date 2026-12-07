import { Stack } from "expo-router"

export default function OrdersLayout() {
    return (
        <Stack
            screenOptions={{
                headerShown: true,
            }}
        >
            <Stack.Screen name="index" options={{ title: "Đơn hàng" }} />
            <Stack.Screen name="[orderId]" options={{ title: "Chi tiết đơn" }} />
        </Stack>
    )
}
