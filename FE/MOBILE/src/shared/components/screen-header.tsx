import { Pressable, View } from "react-native"
import { router } from "expo-router"
import { ChevronLeft } from "lucide-react-native"
import { Text } from "@/shared/ui/text"

interface ScreenHeaderProps {
  title: string
  onBack?: () => void
  showBack?: boolean
  right?: React.ReactNode
}

export default function ScreenHeader({ title, onBack, showBack = true, right }: ScreenHeaderProps) {
  const handleBack = onBack ?? (() => router.back())

  return (
    <View className="flex-row items-center px-4 py-4">
      <View className="w-9 items-start">
        {showBack ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Quay lại"
            hitSlop={8}
            onPress={handleBack}
            className="h-8 w-8 items-center justify-center rounded-full bg-muted active:opacity-70"
          >
            <ChevronLeft size={20} color="#2D211D" />
          </Pressable>
        ) : null}
      </View>

      <Text numberOfLines={1} className="flex-1 text-center text-lead font-extrabold text-foreground">
        {title}
      </Text>

      <View className="w-9 items-end">
        {right}
      </View>
    </View>
  )
}
