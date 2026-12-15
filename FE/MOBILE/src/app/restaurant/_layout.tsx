import { Stack } from "expo-router"

export default function RestaurantLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: "transparent" }, animation:"slide_from_right" }}>
      <Stack.Screen name="[restaurantId]" />
    </Stack>
  )
}
