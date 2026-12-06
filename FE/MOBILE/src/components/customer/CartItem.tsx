import { Image, Text, TouchableOpacity, View } from "react-native"

import type { CartItem } from "@/types/domain/cart"

// TODO: implement cart item row (food info, quantity stepper, remove)

interface CartItemProps {
    item: CartItem
    onChangeQuantity: (itemId: string, quantity: number) => void
    onRemove: (itemId: string) => void
}

export default function CartItem({ item, onChangeQuantity, onRemove }: CartItemProps) {
    return (
        <View style={{ flexDirection: "row", gap: 12, paddingVertical: 12 }}>
            {item.food?.image ? (
                <Image source={{ uri: item.food.image }} style={{ width: 64, height: 64, borderRadius: 8 }} />
            ) : null}
            <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: "600" }}>{item.food?.name ?? item.foodId}</Text>
                <Text>{item.totalPrice}</Text>
            </View>
            <TouchableOpacity onPress={() => onChangeQuantity(item._id, item.quantity + 1)}>
                <Text>+</Text>
            </TouchableOpacity>
            <Text>{item.quantity}</Text>
            <TouchableOpacity onPress={() => onChangeQuantity(item._id, item.quantity - 1)}>
                <Text>-</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => onRemove(item._id)}>
                <Text>Xóa</Text>
            </TouchableOpacity>
        </View>
    )
}
