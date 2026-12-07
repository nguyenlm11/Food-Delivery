import { Stack } from "expo-router"

export default function HomeLayout() {
    return (
        <Stack screenOptions={{ headerShown: true }}        >
            <Stack.Screen name="index" options={{ title: "Nhà hàng" }} />
            <Stack.Screen name="restaurant/[restaurantId]" options={{ title: "Thực đơn" }} />
        </Stack>
    )
}
