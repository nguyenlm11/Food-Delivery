import { View } from "react-native"

// Nền dùng chung: nền kem ấm + vài vòng màu mờ tạo chiều sâu nhẹ. Không dùng thư viện gradient.
// Đặt làm phần tử đầu tiên trong màn, content nằm trên nhờ thứ tự render (không cần zIndex).
export default function AppBackground({ children }: { children: React.ReactNode }) {
  return (
    <View className="flex-1 bg-background">
      <View pointerEvents="none" className="absolute inset-0 overflow-hidden">
        <View className="absolute -right-24 -top-28 h-72 w-72 rounded-full bg-hero-accent/60" />
        <View className="absolute -left-28 top-40 h-64 w-64 rounded-full bg-primary/10" />
        <View className="absolute -bottom-24 right-0 h-72 w-72 rounded-full bg-hero/80" />
      </View>

      {children}
    </View>
  )
}
