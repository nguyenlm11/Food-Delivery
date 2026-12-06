import { Image, Text, TouchableOpacity, View } from "react-native"

import type { Food } from "@/types/domain/food"

// TODO: implement food item (image, name, description, price, add button).
//
// The price shown is `platformPrice` — what the customer pays.
// `originalPrice` is the shop price.

interface FoodItemProps {
    food: Food
    onAdd: (food: Food) => void
}

export default function FoodItem({ food, onAdd }: FoodItemProps) {
    return (
        <View style={{ flexDirection: "row", gap: 12, paddingVertical: 12 }}>
            {food.image ? (
                <Image source={{ uri: food.image }} style={{ width: 72, height: 72, borderRadius: 8 }} />
            ) : null}
            <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: "600" }}>{food.name}</Text>
                <Text>{food.description}</Text>
                <Text style={{ marginTop: 4 }}>{food.platformPrice}</Text>
            </View>
            <TouchableOpacity onPress={() => onAdd(food)}>
                <Text>Thêm</Text>
            </TouchableOpacity>
        </View>
    )
}
