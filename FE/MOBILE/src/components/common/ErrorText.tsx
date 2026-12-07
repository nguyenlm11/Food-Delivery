import { Text, TouchableOpacity, View } from "react-native"

interface ErrorTextProps {
    message?: string
    onRetry?: () => void
}

export default function ErrorText({ message, onRetry }: ErrorTextProps) {
    if (!message) {
        return null
    }

    return (
        <View className="items-center gap-sm rounded-md bg-badge-error-bg p-sm">
            <Text className="text-body text-white">{message}</Text>
            {onRetry ? (
                <TouchableOpacity onPress={onRetry}>
                    <Text className="text-body font-semibold text-white underline">Thử lại</Text>
                </TouchableOpacity>
            ) : null}
        </View>
    )
}
