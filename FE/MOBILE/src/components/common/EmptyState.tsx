import { Text, View } from "react-native"

// TODO: implement empty-state view (icon, title, description, action)

interface EmptyStateProps {
    title: string
    description?: string
}

export default function EmptyState({ title, description }: EmptyStateProps) {
    return (
        <View style={{ padding: 24, alignItems: "center" }}>
            <Text style={{ fontWeight: "600" }}>{title}</Text>
            {description ? <Text style={{ marginTop: 4 }}>{description}</Text> : null}
        </View>
    )
}
