import { Text } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import AppBackground from "../../../shared/components/app-background"

export default function FavoritesScreen() {
  return (
    <SafeAreaView edges={["top", "left", "right"]} className="flex-1 items-center justify-center bg-background">
      <AppBackground />
      <Text className="text-base text-foreground">Yêu thích</Text>
    </SafeAreaView>
  )
}
