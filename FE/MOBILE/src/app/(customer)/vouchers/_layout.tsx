import { Stack } from "expo-router";

export default function VouchersLayout() {
  return (
    <Stack screenOptions={{ headerShown: true }}>
      <Stack.Screen name="index" options={{ title: "Voucher" }} />
    </Stack>
  );
}
