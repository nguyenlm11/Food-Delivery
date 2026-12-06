import { Text, TouchableOpacity, View } from "react-native"

// TODO: implement error text with an optional retry action

interface ErrorTextProps {
    message?: string
    onRetry?: () => void
}

export default function ErrorText({ message, onRetry }: ErrorTextProps) {
    if (!message) {
        return null
    }

    return (
        <View style={{ padding: 16, alignItems: "center" }}>
            <Text style={{ color: "#F04438" }}>{message}</Text>
            {onRetry ? (
                <TouchableOpacity onPress={onRetry}>
                    <Text style={{ marginTop: 8 }}>Thử lại</Text>
                </TouchableOpacity>
            ) : null}
        </View>
    )
}
