import { formatMoney } from "../../../shared/utils/format"

import { getRestaurants } from "./restaurants"

export interface FoodItem {
  _id: string
  name: string
  description: string
  image: string
  platformPrice: number
  originalPrice: number
  menuId: string
}

export interface MenuItem {
  _id: string
  name: string
  foods: FoodItem[]
}

const MOCK_MENUS: Record<string, MenuItem[]> = {
  "rest-1": [
    {
      _id: "menu-1",
      name: "Cơm",
      foods: [
        {
          _id: "food-1",
          name: "Cơm tấm sườn bì chả",
          description: "Sườn nướng, bì, chả trứng",
          image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=300&auto=format&fit=crop&q=80",
          platformPrice: 55000,
          originalPrice: 65000,
          menuId: "menu-1",
        },
        {
          _id: "food-2",
          name: "Cơm gà xối mỡ",
          description: "Gà giòn, cơm mỡ hành",
          image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=300&auto=format&fit=crop&q=80",
          platformPrice: 49000,
          originalPrice: 55000,
          menuId: "menu-1",
        },
        {
          _id: "food-2b",
          name: "Cơm sườn nướng mật ong",
          description: "Sườn nướng mật ong, đồ chua",
          image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=300&auto=format&fit=crop&q=80",
          platformPrice: 59000,
          originalPrice: 69000,
          menuId: "menu-1",
        },
        {
          _id: "food-2c",
          name: "Cơm cá kho tộ",
          description: "Cá basa kho tiêu",
          image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=300&auto=format&fit=crop&q=80",
          platformPrice: 52000,
          originalPrice: 58000,
          menuId: "menu-1",
        },
        {
          _id: "food-2d",
          name: "Cơm cháy chà bông",
          description: "Cơm cháy giòn, chà bông",
          image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=300&auto=format&fit=crop&q=80",
          platformPrice: 45000,
          originalPrice: 49000,
          menuId: "menu-1",
        },
      ],
    },
    {
      _id: "menu-2",
      name: "Đồ uống",
      foods: [
        {
          _id: "food-3",
          name: "Trà đá",
          description: "Ly lớn, ít đá",
          image: "https://images.unsplash.com/photo-1558857563-b371033873b8?w=300&auto=format&fit=crop&q=80",
          platformPrice: 5000,
          originalPrice: 5000,
          menuId: "menu-2",
        },
        {
          _id: "food-4",
          name: "Trà sữa trân châu",
          description: "Trân châu đen, ít đường",
          image: "https://images.unsplash.com/photo-1558857563-b371033873b8?w=300&auto=format&fit=crop&q=80",
          platformPrice: 20000,
          originalPrice: 25000,
          menuId: "menu-2",
        },
      ],
    },
    {
      _id: "menu-pho",
      name: "Bún, phở",
      foods: [
        {
          _id: "food-pho-bo",
          name: "Phở bò tái",
          description: "Phở bò với hành lá và rau thơm",
          image: "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=300&auto=format&fit=crop&q=80",
          platformPrice: 65000,
          originalPrice: 65000,
          menuId: "menu-pho",
        },
      ],
    },
  ],
  "rest-2": [
    {
      _id: "menu-3",
      name: "Burger",
      foods: [
        {
          _id: "food-5",
          name: "Burger bò phô mai",
          description: "Bò nướng, phô mai cheddar",
          image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=300&auto=format&fit=crop&q=80",
          platformPrice: 59000,
          originalPrice: 69000,
          menuId: "menu-3",
        },
      ],
    },
    {
      _id: "menu-4",
      name: "Ăn kèm",
      foods: [
        {
          _id: "food-6",
          name: "Khoai tây chiên",
          description: "Giòn, vàng",
          image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=300&auto=format&fit=crop&q=80",
          platformPrice: 29000,
          originalPrice: 35000,
          menuId: "menu-4",
        },
      ],
    },
  ],
  "rest-3": [
    {
      _id: "menu-5",
      name: "Pizza",
      foods: [
        {
          _id: "food-7",
          name: "Pizza hải sản",
          description: "Tôm, mực, phô mai",
          image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=300&auto=format&fit=crop&q=80",
          platformPrice: 189000,
          originalPrice: 219000,
          menuId: "menu-5",
        },
        {
          _id: "food-8",
          name: "Pizza phô mai",
          description: "Phô mai mozzarella",
          image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=300&auto=format&fit=crop&q=80",
          platformPrice: 169000,
          originalPrice: 189000,
          menuId: "menu-5",
        },
      ],
    },
    {
      _id: "menu-6",
      name: "Đồ uống",
      foods: [
        {
          _id: "food-9",
          name: "Trà đào",
          description: "Đào ngâm, ít đá",
          image: "https://images.unsplash.com/photo-1558857563-b371033873b8?w=300&auto=format&fit=crop&q=80",
          platformPrice: 35000,
          originalPrice: 35000,
          menuId: "menu-6",
        },
      ],
    },
  ],
  "rest-closed": [
    {
      _id: "menu-7",
      name: "Trà sữa",
      foods: [
        {
          _id: "food-10",
          name: "Trà sữa trân châu đường đen",
          description: "Trân châu đường đen",
          image: "https://images.unsplash.com/photo-1558857563-b371033873b8?w=300&auto=format&fit=crop&q=80",
          platformPrice: 35000,
          originalPrice: 40000,
          menuId: "menu-7",
        },
      ],
    },
  ],
}

export function getMenusByRestaurantId(restaurantId: string) {
  return MOCK_MENUS[restaurantId] ?? []
}

export interface PopularFood {
  name: string
  restaurant: string
  price: string
  image: string
}

// Món nổi bật cho Home. Lấy từ menu của các quán đang mở.
export function getPopularFoods(): PopularFood[] {
  const result: PopularFood[] = []

  for (const restaurant of getRestaurants()) {
    for (const menu of MOCK_MENUS[restaurant._id] ?? []) {
      for (const food of menu.foods) {
        result.push({
          name: food.name,
          restaurant: restaurant.name,
          price: formatMoney(food.platformPrice),
          image: food.image,
        })
      }
    }
  }

  return result.slice(0, 3)
}
