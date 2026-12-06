import { Text, View } from "react-native"

import { orderStatusConfig } from "@/config/status"
import { toneColors } from "@/config/theme"

// TODO: implement status badge (pill with the status label and tone colour).
//
// The label comes from config/status.ts — never hardcoded Vietnamese text.

interface StatusBadgeProps {
    status: string
}

export default function StatusBadge({ status }: StatusBadgeProps) {
    const item = orderStatusConfig[status]

    if (!item) {
        return null
    }

    return (
        <View style={{ alignSelf: "flex-start", backgroundColor: toneColors[item.tone], borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 }}>
            <Text style={{ color: "#FFFFFF", fontSize: 12 }}>{item.label}</Text>
        </View>
    )
}
