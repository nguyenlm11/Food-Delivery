import { Text, TouchableOpacity, View } from "react-native"

import type { Order } from "@/types/domain/order"

// TODO: implement driver order card (order code, restaurant, total, status)

interface OrderCardProps {
    order: Order
    onPress: () => void
}

export default function OrderCard({ order, onPress }: OrderCardProps) {
    return (
        <TouchableOpacity onPress={onPress}>
            <View style={{ paddingVertical: 12 }}>
                <Text style={{ fontWeight: "600" }}>{order.orderCode}</Text>
                <Text>{order.restaurantName ?? order.restaurantId}</Text>
                <Text>{order.totalAmount}</Text>
            </View>
        </TouchableOpacity>
    )
}
