import { Stack } from "expo-router"

export default function CheckoutLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: "transparent" }, animation: "slide_from_right" }}>
      <Stack.Screen name="[restaurantId]" />
    </Stack>
  )
}
