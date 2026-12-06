import { Text, View } from "react-native"

// TODO: implement earnings card (title, amount)

interface EarningsCardProps {
    title: string
    amount: number
}

export default function EarningsCard({ title, amount }: EarningsCardProps) {
    return (
        <View style={{ padding: 16 }}>
            <Text>{title}</Text>
            <Text style={{ fontSize: 22, fontWeight: "700" }}>{amount}</Text>
        </View>
    )
}
