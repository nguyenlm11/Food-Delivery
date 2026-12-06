import { type ReactNode } from "react"
import { Text, TouchableOpacity, View } from "react-native"

// TODO: implement tab bar (tab list, active state, change handler)

interface TabBarProps {
    tabs: { name: string, label: string, icon?: ReactNode }[]
    active: string
    onChange: (name: string) => void
}

export default function TabBar({ tabs, active, onChange }: TabBarProps) {
    return (
        <View style={{ flexDirection: "row", justifyContent: "space-around", borderTopWidth: 1, borderTopColor: "#E4E7EC" }}>
            {tabs.map((tab) => (
                <TouchableOpacity key={tab.name} onPress={() => onChange(tab.name)} style={{ paddingVertical: 10 }}>
                    {tab.icon}
                    <Text style={{ fontWeight: active === tab.name ? "700" : "400" }}>{tab.label}</Text>
                </TouchableOpacity>
            ))}
        </View>
    )
}
