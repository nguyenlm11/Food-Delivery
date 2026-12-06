export interface CreateCartBody {
    restaurantId: string
    items: {
        foodId: string
        quantity: number
        modifierOptionIds?: string[]
    }[]
}

// Mirrors BE/src/models/cart.model.ts
export interface Cart {
    _id: string
    userId: string
    restaurantId: string
    totalItemCount: number
    totalPrice: number
    createdAt: string
    updatedAt: string
    items?: CartItem[]
}

export interface CartItem {
    _id: string
    cartId: string
    foodId: string
    quantity: number
    price: number
    optionsKey: string
    createdAt: string
    updatedAt: string
    food?: {
        _id: string
        name: string
        image: string
        platformPrice: number
    }
}
