import { restaurantCategories } from "./categories"
import { getMenusByRestaurantId } from "./menus"
import { getRestaurants } from "./restaurants"

export const sortOptions = ["Gần nhất", "Đánh giá cao nhất"] as const

interface SearchFilters {
  categoryId?: string
  radius?: number
  sort?: (typeof sortOptions)[number]
  maxDeliveryFee?: number
  minRating?: number
}

export const normalizeSearch = (text: string) =>
  text.trim().toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d")

export function searchRestaurants(
  query: string,
  { categoryId, radius = 0, sort = "Gần nhất", maxDeliveryFee = 0, minRating = 0 }: SearchFilters = {}
) {
  const category = restaurantCategories.find(item => item.id === categoryId)
  const text = query.trim().toLowerCase().normalize()
  const useAccents = text !== normalizeSearch(text)
  const keyword = useAccents ? text : normalizeSearch(text)
  const matches = (name: string) =>
    (useAccents ? name.toLowerCase().normalize() : normalizeSearch(name)).includes(keyword)

  return getRestaurants().flatMap(restaurant => {
    if (category && !category.restaurantIds.includes(restaurant._id)) return []
    const distance = Number.parseFloat(restaurant.distance)
    if (radius && distance > radius) return []
    if (restaurant.rating < minRating) return []
    if (maxDeliveryFee && restaurant.deliveryFee >= maxDeliveryFee) return []

    const foods = getMenusByRestaurantId(restaurant._id).flatMap(menu => menu.foods)

    const matchedFood = keyword ? foods.find(food => matches(food.name)) : undefined
    if (keyword && !matches(restaurant.name) && !matchedFood) return []
    return [{ restaurant, distance, matchedFood, foods }]
  }).sort((a, b) => {
    if (sort === "Đánh giá cao nhất") {
      return b.restaurant.rating - a.restaurant.rating || a.distance - b.distance
    }
    return a.distance - b.distance
  })
}
