import { View } from "react-native"

export default function AppBackground() {
  return (
    <View pointerEvents="none" className="absolute inset-0 overflow-hidden">
      <View className="absolute -right-24 -top-28 h-72 w-72 rounded-full bg-hero-accent/60" />
      <View className="absolute -left-28 top-40 h-64 w-64 rounded-full bg-primary/10" />
      <View className="absolute -bottom-24 right-0 h-72 w-72 rounded-full bg-hero/80" />
    </View>
  )
}
