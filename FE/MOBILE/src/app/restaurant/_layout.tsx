import { Stack } from "expo-router"

export default function RestaurantLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: "transparent" } }}>
      <Stack.Screen name="[restaurantId]" />
    </Stack>
  )
}
