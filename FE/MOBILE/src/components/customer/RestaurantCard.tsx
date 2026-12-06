import { Image, Text, TouchableOpacity, View } from "react-native"

import type { Restaurant } from "@/types/domain/restaurant"

// TODO: implement restaurant card (cover image, name, rating, address, distance)

interface RestaurantCardProps {
    restaurant: Restaurant
    onPress: () => void
}

export default function RestaurantCard({ restaurant, onPress }: RestaurantCardProps) {
    return (
        <TouchableOpacity onPress={onPress}>
            <View>
                {restaurant.coverImage ? (
                    <Image source={{ uri: restaurant.coverImage }} style={{ width: "100%", height: 160 }} />
                ) : null}
                <Text style={{ fontWeight: "600", marginTop: 8 }}>{restaurant.name}</Text>
                <Text>{restaurant.address}</Text>
            </View>
        </TouchableOpacity>
    )
}
