import { Text } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"

export default function ProfileScreen() {
  return (
    <SafeAreaView edges={["top", "left", "right"]} className="flex-1 bg-background items-center justify-center">
      <Text className="text-base text-foreground">Tài khoản</Text>
    </SafeAreaView>
  )
}
