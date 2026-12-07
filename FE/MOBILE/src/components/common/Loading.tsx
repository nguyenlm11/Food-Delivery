import { ActivityIndicator, Text, View } from "react-native"

interface LoadingProps {
    label?: string
    fullScreen?: boolean
}

export default function Loading({ label, fullScreen = false }: LoadingProps) {
    return (
        <View className={`items-center justify-center ${fullScreen ? "flex-1 bg-background-base" : "p-md"}`}>
            <ActivityIndicator color="#FF6B15" />
            {label ? <Text className="mt-sm text-body text-text-secondary">{label}</Text> : null}
        </View>
    )
}
