import { Stack } from "expo-router";

export default function FavoritesLayout() {
  return (
    <Stack screenOptions={{ headerShown: true }}>
      <Stack.Screen name="index" options={{ title: "Yêu thích" }} />
    </Stack>
  );
}
