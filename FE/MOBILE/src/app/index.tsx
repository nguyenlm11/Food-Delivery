import { Text, View } from "react-native";

export default function HomeScreen() {
  return (
    <View className="flex-1 items-center justify-center bg-white">
      <Text className="text-2xl font-bold text-orange-500">
        Foodie Mobile
      </Text>
      <Text className="mt-2 text-red-900">
        NativeWind v5 + Tailwind CSS 4
      </Text>
    </View>
  );
}