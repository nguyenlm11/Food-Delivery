import { ActivityIndicator, Text, View } from "react-native"

// TODO: implement loading indicator (spinner + optional label)

interface LoadingProps {
    label?: string
    fullScreen?: boolean
}

export default function Loading({ label, fullScreen = false }: LoadingProps) {
    return (
        <View style={{ flex: fullScreen ? 1 : undefined, alignItems: "center", justifyContent: "center", padding: 16 }}>
            <ActivityIndicator />
            {label ? <Text style={{ marginTop: 8 }}>{label}</Text> : null}
        </View>
    )
}
