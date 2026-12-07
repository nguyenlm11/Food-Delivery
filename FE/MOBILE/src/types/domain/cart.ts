export interface CreateCartBody {
    restaurantId: string
    items: {
        foodId: string
        quantity: number
        modifierOptionIds?: string[]
    }[]
}

// Response của BE không type riêng — dùng `any`.
//
// Lưu ý khi đọc cart item: BE tính sẵn `unitPrice` và `totalPrice` khi đọc
// (BE/src/services/cart.service.ts:268-273), trong đó
// unitPrice = price + giá option, totalPrice = unitPrice * quantity.
