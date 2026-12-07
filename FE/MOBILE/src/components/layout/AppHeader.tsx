import { type ReactNode } from "react"
import { Text, View } from "react-native"

// TODO: implement app header (title, subtitle, optional right slot)

interface AppHeaderProps {
    title: string
    subtitle?: string
    right?: ReactNode
}

export default function AppHeader({ title, subtitle, right }: AppHeaderProps) {
    return (
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 16 }}>
            <View>
                <Text style={{ fontSize: 22, fontWeight: "700" }}>{title}</Text>
                {subtitle ? <Text style={{ marginTop: 2 }}>{subtitle}</Text> : null}
            </View>
            {right}
        </View>
    )
}
