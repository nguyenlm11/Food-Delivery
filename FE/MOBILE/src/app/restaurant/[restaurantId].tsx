import { router, useLocalSearchParams } from "expo-router"
import { useState } from "react"
import { Pressable, ScrollView, View, Linking } from "react-native"
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context"
import { Image } from "expo-image"
import { ChevronLeft, MapPin, Navigation, Phone, Plus, Search, Share2, ShoppingCart, Star, Store, Utensils } from "lucide-react-native"
import { Text } from "../../shared/ui/text"
import AppBackground from "../../shared/components/app-background"
import FoodOptionSheet, { type ModifierGroup } from "../../features/customer/components/food-option-sheet"

// NOTE(BE): GET /restaurants/:restaurantId trả về restaurant kèm categories[].
// Shape dưới đây bám theo Restaurant model: name, description, logoImage, coverImage,
// phone, address, openTime, closeTime, status, approvalStatus.
// BE CHƯA CÓ: rating, totalReviews, isOpen, shipFee, minOrder -> dùng giá trị tạm để dựng UI.
interface RestaurantSummary {
  _id: string
  name: string
  description: string
  logoImage: string
  coverImage: string
  phone: string
  address: string
  openTime: string
  closeTime: string
  status: "ACTIVE" | "INACTIVE" | "CLOSED" | "DELETED"
  rating: number
  totalReviews: number
}

// NOTE(BE): GET /foods?restaurantId= trả Food: name, description, image, platformPrice,
// originalPrice, status, menuId. Menu nhóm món theo GET /menus?restaurantId=.
interface FoodItem {
  _id: string
  name: string
  description: string
  image: string
  platformPrice: number
  originalPrice: number
  menuId: string
}

interface MenuItem {
  _id: string
  name: string
  foods: FoodItem[]
}

// Một dòng giỏ = một biến thể (món + tập option). Giữ optionIds vì "Cơm tấm + sườn"
// và "Cơm tấm + trứng" khác giá nên không gộp theo foodId được.
interface CartLine {
  foodId: string
  optionIds: string[]
  quantity: number
}

const lineUnitPrice = (food: FoodItem, optionIds: string[], groups: ModifierGroup[]) => {
  let total = food.platformPrice
  for (const group of groups) {
    for (const option of group.options) {
      if (optionIds.includes(option._id)) {
        total += option.priceAdjustment
      }
    }
  }
  return total
}

const lineKey = (foodId: string, optionIds: string[]) => `${foodId}|${[...optionIds].sort().join(",")}`

// NOTE(BE): BE CHƯA CÓ API review/rating. Mock dưới đây chỉ để dựng UI,
// shape dự kiến: GET /restaurants/:restaurantId/reviews -> { rating, totalReviews, distribution, reviews[] }.
interface ReviewItem {
  _id: string
  customerName: string
  rating: number
  comment: string
  createdAt: string
}

const MOCK_RESTAURANTS: Record<string, RestaurantSummary> = {
  "rest-1": {
    _id: "rest-1",
    name: "Bếp Nhà · Cơm ngon mỗi ngày",
    description: "Cơm Việt · Món nhà làm",
    logoImage:
      "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=200&auto=format&fit=crop&q=80",
    coverImage:
      "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800&auto=format&fit=crop&q=80",
    phone: "0901 234 567",
    address: "S1.03 Vinhome Grand Park, Quận 9, TP.HCM",
    openTime: "08:00",
    closeTime: "22:00",
    status: "ACTIVE",
    rating: 4.8,
    totalReviews: 1240,
  },
  "rest-2": {
    _id: "rest-2",
    name: "The Burger Corner",
    description: "Burger · Đồ ăn nhanh",
    logoImage:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=200&auto=format&fit=crop&q=80",
    coverImage:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&auto=format&fit=crop&q=80",
    phone: "0902 345 678",
    address: "12 Nguyễn Huệ, Quận 1, TP.HCM",
    openTime: "10:00",
    closeTime: "23:00",
    status: "ACTIVE",
    rating: 4.7,
    totalReviews: 860,
  },
  "rest-3": {
    _id: "rest-3",
    name: "Pizza & Friends",
    description: "Pizza · Món Ý",
    logoImage:
      "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=200&auto=format&fit=crop&q=80",
    coverImage:
      "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&auto=format&fit=crop&q=80",
    phone: "0903 456 789",
    address: "45 Lê Lợi, Quận 1, TP.HCM",
    openTime: "09:00",
    closeTime: "22:30",
    status: "ACTIVE",
    rating: 4.9,
    totalReviews: 2015,
  },
  "rest-closed": {
    _id: "rest-closed",
    name: "Trà sữa Mộc",
    description: "Trà sữa · Đồ uống",
    logoImage:
      "https://images.unsplash.com/photo-1551024506-0bccd828d307?w=200&auto=format&fit=crop&q=80",
    coverImage:
      "https://images.unsplash.com/photo-1551024506-0bccd828d307?w=800&auto=format&fit=crop&q=80",
    phone: "0904 567 890",
    address: "88 Phan Xích Long, Phú Nhuận, TP.HCM",
    openTime: "08:00",
    closeTime: "22:00",
    status: "CLOSED",
    rating: 4.5,
    totalReviews: 320,
  },
}

const STATUS_LABEL: Record<RestaurantSummary["status"], string> = {
  ACTIVE: "Đang hoạt động",
  INACTIVE: "Tạm nghỉ",
  CLOSED: "Tạm nghỉ",
  DELETED: "Ngừng hoạt động",
}

// NOTE(BE): Mock tạm, chưa có API review.
const MOCK_REVIEWS: Record<string, ReviewItem[]> = {
  "rest-1": [
    {
      _id: "rv-1",
      customerName: "Nguyễn Thị Lan",
      rating: 5,
      comment: "Cơm nóng, sườn mềm, giao đúng giờ. Sẽ đặt lại.",
      createdAt: "2 ngày trước",
    },
    {
      _id: "rv-2",
      customerName: "Trần Minh Quân",
      rating: 4,
      comment: "Món ngon nhưng phần cơm hơi ít so với giá.",
      createdAt: "5 ngày trước",
    },
    {
      _id: "rv-3",
      customerName: "Lê Thu Hà",
      rating: 5,
      comment: "Đóng gói cẩn thận, trà sữa ngon, ít đường đúng yêu cầu.",
      createdAt: "1 tuần trước",
    },
  ],
  "rest-2": [
    {
      _id: "rv-4",
      customerName: "Phạm Anh Tuấn",
      rating: 5,
      comment: "Burger bò mọng nước, phô mai tan chảy. Khoai tây chiên giòn.",
      createdAt: "3 ngày trước",
    },
    {
      _id: "rv-5",
      customerName: "Đỗ Khánh Linh",
      rating: 4,
      comment: "Ngon, nhưng hơi mặn so với khẩu vị của mình.",
      createdAt: "2 tuần trước",
    },
  ],
  "rest-3": [
    {
      _id: "rv-6",
      customerName: "Vũ Hoàng Nam",
      rating: 5,
      comment: "Pizza hải sản tươi, viền giòn. Đế mỏng đúng kiểu mình thích.",
      createdAt: "1 ngày trước",
    },
  ],
  // Quán tạm nghỉ chưa có đánh giá, để kiểm tra empty state.
  "rest-closed": [],
}

const TABS = [
  { key: "menu", label: "Thực đơn" },
  { key: "review", label: "Đánh giá" },
] as const

type TabKey = (typeof TABS)[number]["key"]

// NOTE(BE): Mock tạm theo shape BE (ModifierGroup + ModifierOption).
// Thực tế mỗi món có bộ group riêng qua FoodModifierGroup. Ở đây gán theo foodId
// để dựng UI; khi nối API thì gọi GET /modifier-groups?foodId= hoặc endpoint tương đương.
const MOCK_MODIFIERS: Record<string, ModifierGroup[]> = {
  "food-1": [
    {
      _id: "grp-size",
      name: "Chọn cỡ",
      minSelect: 1,
      maxSelect: 1,
      options: [
        { _id: "opt-size-s", groupId: "grp-size", name: "Vừa", priceAdjustment: 0, sortOrder: 1 },
        { _id: "opt-size-l", groupId: "grp-size", name: "Lớn", priceAdjustment: 10000, sortOrder: 2 },
      ],
    },
    {
      _id: "grp-topping",
      name: "Thêm topping",
      minSelect: 0,
      maxSelect: 3,
      options: [
        { _id: "opt-top-suon", groupId: "grp-topping", name: "Thêm sườn", priceAdjustment: 20000, sortOrder: 1 },
        { _id: "opt-top-trung", groupId: "grp-topping", name: "Thêm trứng", priceAdjustment: 8000, sortOrder: 2 },
        { _id: "opt-top-bi", groupId: "grp-topping", name: "Thêm bì", priceAdjustment: 10000, sortOrder: 3 },
      ],
    },
  ],
  "food-4": [
    {
      _id: "grp-sugar",
      name: "Mức đường",
      minSelect: 1,
      maxSelect: 1,
      options: [
        { _id: "opt-sugar-0", groupId: "grp-sugar", name: "Không đường", priceAdjustment: 0, sortOrder: 1 },
        { _id: "opt-sugar-50", groupId: "grp-sugar", name: "50% đường", priceAdjustment: 0, sortOrder: 2 },
        { _id: "opt-sugar-100", groupId: "grp-sugar", name: "100% đường", priceAdjustment: 0, sortOrder: 3 },
      ],
    },
    {
      _id: "grp-topping-drink",
      name: "Thêm topping",
      minSelect: 0,
      maxSelect: 2,
      options: [
        { _id: "opt-top-tranchau", groupId: "grp-topping-drink", name: "Trân châu", priceAdjustment: 5000, sortOrder: 1 },
        { _id: "opt-top-pudding", groupId: "grp-topping-drink", name: "Pudding", priceAdjustment: 7000, sortOrder: 2 },
      ],
    },
  ],
}

const modifiersForFood = (foodId: string) => MOCK_MODIFIERS[foodId] ?? []

// NOTE(BE): Mock tạm theo shape BE. Sẽ xóa khi nối API.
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

export default function RestaurantDetailScreen() {
  const insets = useSafeAreaInsets()
  const params = useLocalSearchParams<{ restaurantId?: string }>()
  const restaurantId = typeof params.restaurantId === "string" ? params.restaurantId : ""
  const restaurant = MOCK_RESTAURANTS[restaurantId]
  const isActive = restaurant?.status === "ACTIVE"

  const menus = MOCK_MENUS[restaurantId] ?? []
  const reviews = MOCK_REVIEWS[restaurantId] ?? []

  const [activeTab, setActiveTab] = useState<TabKey>("menu")
  const [selectedMenuId, setSelectedMenuId] = useState("all")
  const [cart, setCart] = useState<CartLine[]>([])
  const [sheetFood, setSheetFood] = useState<FoodItem | null>(null)
  const [sheetOptions, setSheetOptions] = useState<string[]>([])
  const [sheetQuantity, setSheetQuantity] = useState(1)

  const visibleMenus =
    selectedMenuId === "all" ? menus : menus.filter((menu) => menu._id === selectedMenuId)

  const allFoods = menus.flatMap((menu) => menu.foods)

  const cartCount = cart.reduce((sum, line) => sum + line.quantity, 0)
  const cartTotal = cart.reduce((sum, line) => {
    const food = allFoods.find((item) => item._id === line.foodId)
    if (!food) return sum
    return sum + lineUnitPrice(food, line.optionIds, modifiersForFood(food._id)) * line.quantity
  }, 0)

  const quantityOfFood = (foodId: string) =>
    cart.reduce((sum, line) => (line.foodId === foodId ? sum + line.quantity : sum), 0)

  const addCartLine = (foodId: string, optionIds: string[], quantity: number) => {
    setCart((current) => {
      const key = lineKey(foodId, optionIds)
      const existing = current.find((line) => lineKey(line.foodId, line.optionIds) === key)
      if (existing) {
        return current.map((line) =>
          line === existing ? { ...line, quantity: line.quantity + quantity } : line,
        )
      }
      return [...current, { foodId, optionIds, quantity }]
    })
  }

  const handleAddPress = (food: FoodItem) => {
    setSheetFood(food)
    setSheetOptions([])
    setSheetQuantity(1)
  }

  const sheetGroups = sheetFood ? modifiersForFood(sheetFood._id) : []

  // maxSelect = 1 chọn như radio, còn lại như checkbox.
  const toggleSheetOption = (group: ModifierGroup, optionId: string) => {
    setSheetOptions((current) => {
      if (group.maxSelect === 1) {
        const withoutGroup = current.filter(
          (id) => !group.options.some((option) => option._id === id),
        )
        return current.includes(optionId) ? withoutGroup : [...withoutGroup, optionId]
      }
      if (current.includes(optionId)) {
        return current.filter((id) => id !== optionId)
      }
      const chosenInGroup = current.filter((id) =>
        group.options.some((option) => option._id === id),
      )
      if (chosenInGroup.length >= group.maxSelect) return current
      return [...current, optionId]
    })
  }

  const sheetMissingRequired = sheetGroups.some(
    (group) =>
      group.minSelect > 0 &&
      group.options.filter((option) => sheetOptions.includes(option._id)).length < group.minSelect,
  )

  const sheetUnitPrice = sheetFood ? lineUnitPrice(sheetFood, sheetOptions, sheetGroups) : 0

  const starDistribution = [5, 4, 3, 2, 1].map((star) => {
    const count = reviews.filter((review) => review.rating === star).length
    return { star, count }
  })

  if (!restaurant) {
    return (
      <SafeAreaView edges={["top", "left", "right"]} className="flex-1">
        <View className="items-center px-5 pt-16">
          <View className="h-16 w-16 items-center justify-center rounded-full bg-muted">
            <Store size={28} color="#756A66" />
          </View>
          <Text className="mt-4 text-center text-subtitle font-semibold text-foreground">
            Không tìm thấy quán
          </Text>
          <Text className="mt-1 text-center text-body-sm text-muted-foreground">
            Quán này không còn tồn tại hoặc chưa được đồng bộ.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.back()}
            className="mt-5 rounded-full bg-primary px-6 py-2.5 active:opacity-70"
          >
            <Text className="text-body font-bold text-white">Quay lại</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    )
  }

  // Gọi quán và mở bản đồ bằng Linking có sẵn của React Native, không thêm thư viện.
  // Bỏ khoảng trắng trong số điện thoại vì scheme tel: không nhận.
  const callRestaurant = () => {
    Linking.openURL(`tel:${restaurant.phone.replace(/\s/g, "")}`).catch(() => {
      // Máy không có app gọi điện (ví dụ emulator) thì bỏ qua, không làm app crash.
    })
  }

  const openDirection = () => {
    const query = encodeURIComponent(restaurant.address)
    Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${query}`).catch(() => { })
  }

  return (
    <SafeAreaView edges={["top", "left", "right"]} className="flex-1 bg-background">
      <AppBackground />
      {/* Hero: ảnh bìa + nút nổi */}
      <View className="relative">
        <View className="h-[170px] w-full overflow-hidden bg-muted">
          <Image
            source={{ uri: restaurant.coverImage }}
            contentFit="cover"
            style={{ width: "100%", height: "100%" }}
          />
        </View>

        <View className="absolute left-4 right-4 top-5 flex-row items-center justify-end">
          <View className="flex-row items-center gap-2">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Tìm món trong quán"
              hitSlop={10}
              className="h-10 w-10 items-center justify-center rounded-full bg-white/90 active:opacity-70"
            >
              <Search size={18} color="#2D211D" />
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Chia sẻ quán"
              hitSlop={10}
              className="h-10 w-10 items-center justify-center rounded-full bg-white/90 active:opacity-70"
            >
              <Share2 size={19} color="#2D211D" />
            </Pressable>
          </View>
        </View>
      </View>

      {/* Card quán đè mép dưới ảnh bìa */}
      <View className="-mt-8 mx-4 rounded-[22px] bg-surface p-4 shadow-card android:elevation-sm">
        <View className="flex-row items-start gap-3">
          <View className="h-14 w-14 overflow-hidden rounded-[14px] bg-muted">
            <Image
              source={{ uri: restaurant.logoImage }}
              contentFit="cover"
              style={{ width: "100%", height: "100%" }}
            />
          </View>

          <View className="min-w-0 flex-1">
            <Text numberOfLines={2} className="text-title font-extrabold leading-[23px] text-foreground">
              {restaurant.name}
            </Text>

            <View className="mt-1 flex-row items-center gap-1">
              <Star size={13} color="#F4A623" fill="#F4A623" />
              <Text className="text-caption font-bold text-foreground">
                {restaurant.rating}
              </Text>
              <Text className="text-label text-muted-foreground">
                ({restaurant.totalReviews.toLocaleString("vi-VN")} đánh giá)
              </Text>
            </View>

            <View className="mt-1 flex-row items-start gap-1">
              <MapPin size={12} color="#756A66" />
              <Text numberOfLines={2} className="flex-1 text-label leading-[16px] text-muted-foreground">
                {restaurant.address}
              </Text>
            </View>
          </View>
        </View>

        <View className="mt-3 flex-row items-center justify-between">
          <View className="min-w-0 flex-1 flex-row items-center gap-2">
            <View
              className={`flex-row items-center gap-1 rounded-full px-2.5 py-1 ${isActive ? "bg-success-surface" : "bg-neutral-surface"}`}
            >
              <View className={`h-1.5 w-1.5 rounded-full ${isActive ? "bg-success" : "bg-neutral"}`} />
              <Text
                className={`text-label font-bold ${isActive ? "text-success" : "text-neutral"}`}
              >
                {STATUS_LABEL[restaurant.status]}
              </Text>
            </View>

            <Text numberOfLines={1} className="shrink text-label text-muted-foreground">
              {restaurant.openTime} – {restaurant.closeTime}
            </Text>
          </View>

          {/* Gọi quán và chỉ đường: 2 icon tròn, nối thật bằng Linking của React Native */}
          <View className="flex-row items-center gap-1.5 pl-2">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Gọi quán ${restaurant.phone}`}
              hitSlop={6}
              onPress={callRestaurant}
              className="h-9 w-9 items-center justify-center rounded-full bg-primary/10 active:opacity-70"
            >
              <Phone size={16} color="#E66D12" />
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Chỉ đường tới quán"
              hitSlop={6}
              onPress={openDirection}
              className="h-9 w-9 items-center justify-center rounded-full bg-primary/10 active:opacity-70"
            >
              <Navigation size={15} color="#E66D12" />
            </Pressable>
          </View>
        </View>
      </View>

      {/* 2 tab: Thực đơn / Đánh giá */}
      <View className="mt-3 flex-row border-b border-border">
        {TABS.map((tab) => {
          const isCurrent = activeTab === tab.key
          return (
            <Pressable
              key={tab.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: isCurrent }}
              onPress={() => setActiveTab(tab.key)}
              className="flex-1 items-center pb-2 active:opacity-70"
            >
              <Text
                className={`text-body-sm ${isCurrent ? "font-extrabold text-primary" : "font-semibold text-muted-foreground"}`}
              >
                {tab.label}
              </Text>
              {/* Gạch chân cam cho tab đang chọn */}
              <View className={`mt-1.5 h-[2px] w-14 rounded-full ${isCurrent ? "bg-primary" : "bg-transparent"}`} />
            </Pressable>
          )
        })}
      </View>

      {activeTab === "menu" ? (
        /* Thực đơn: sidebar danh mục bên trái, danh sách món cuộn bên phải */
        <View className="flex-1 flex-row">
          {/* Dùng px tuyệt đối thay vì w-24: spacing của Tailwind tính theo rem,
              mà RN quy ước 1rem = 14px nên w-24 sẽ ra 84px thay vì 96px. */}
          <View className="w-[96px] shrink-0">
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingVertical: 8, gap: 4 }}
            >
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: selectedMenuId === "all" }}
                onPress={() => setSelectedMenuId("all")}
                className={`mx-2 rounded-[12px] px-2 py-2.5 active:opacity-70 ${selectedMenuId === "all" ? "bg-primary/10" : ""
                  }`}
              >
                <Text
                  numberOfLines={2}
                  className={`text-caption ${selectedMenuId === "all"
                    ? "font-extrabold text-primary"
                    : "font-semibold text-muted-foreground"
                    }`}
                >
                  Tất cả
                </Text>
              </Pressable>
              {menus.map((menu) => {
                const isMenuSelected = selectedMenuId === menu._id
                return (
                  <Pressable
                    key={menu._id}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isMenuSelected }}
                    onPress={() => setSelectedMenuId(menu._id)}
                    className={`mx-2 rounded-[12px] px-2 py-2.5 active:opacity-70 ${isMenuSelected ? "bg-primary/10" : ""
                      }`}
                  >
                    <Text
                      numberOfLines={2}
                      className={`text-caption ${isMenuSelected ? "font-extrabold text-primary" : "font-semibold text-muted-foreground"}`}
                    >
                      {menu.name}
                    </Text>
                  </Pressable>
                )
              })}
            </ScrollView>
          </View>

          <View className="flex-1">
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{
                paddingHorizontal: 12,
                paddingTop: 8,
                paddingBottom: Math.max(insets.bottom, 8) + (cartCount > 0 ? 96 : 16),
              }}
            >
              {visibleMenus.length === 0 ? (
                <View className="items-center rounded-[20px] bg-surface py-12 shadow-card android:elevation-sm">
                  <View className="h-12 w-12 items-center justify-center rounded-full bg-muted">
                    <Utensils size={22} color="#C9C2BD" />
                  </View>
                  <Text className="mt-3 text-[13.5px] font-extrabold text-foreground">Quán chưa có món nào</Text>
                  <Text className="mt-1 text-[11.5px] text-muted-foreground">Vui lòng quay lại sau nhé.</Text>
                </View>
              ) : (
                visibleMenus.map((menu) => (
                  <View key={menu._id} className="mb-5">
                    <Text className="mb-2.5 text-body-lg font-extrabold text-foreground">{menu.name}</Text>
                    {menu.foods.map((food) => {
                      const picked = quantityOfFood(food._id)
                      return (
                        <View key={food._id} className="mb-3 flex-row gap-3">
                          <View className="h-[68px] w-[68px] overflow-hidden rounded-[14px] bg-muted">
                            <Image
                              source={{ uri: food.image }}
                              contentFit="cover"
                              style={{ width: "100%", height: "100%" }}
                            />
                          </View>

                          <View className="min-w-0 flex-1 justify-center">
                            <Text numberOfLines={1} className="text-body font-bold text-foreground">
                              {food.name}
                            </Text>
                            <Text numberOfLines={1} className="mt-0.5 text-label text-muted-foreground">
                              {food.description}
                            </Text>

                            <View className="mt-1 flex-row items-center gap-1.5">
                              <Text className="text-body-sm font-extrabold text-primary">
                                {food.platformPrice.toLocaleString("vi-VN")}đ
                              </Text>
                              {food.originalPrice > food.platformPrice ? (
                                <Text className="text-label text-subtle-foreground line-through">
                                  {food.originalPrice.toLocaleString("vi-VN")}đ
                                </Text>
                              ) : null}
                            </View>
                          </View>

                          <View className="justify-center">
                            <Pressable
                              accessibilityRole="button"
                              accessibilityLabel={`Thêm ${food.name}`}
                              hitSlop={6}
                              onPress={() => handleAddPress(food)}
                              className="h-8 w-8 items-center justify-center rounded-full bg-primary active:opacity-70"
                            >
                              <Plus size={17} color="#FFFFFF" />
                            </Pressable>
                            {picked > 0 ? (
                              <Text className="mt-1 text-center text-label font-bold text-primary">
                                x{picked}
                              </Text>
                            ) : null}
                          </View>
                        </View>
                      )
                    })}
                  </View>
                ))
              )}
            </ScrollView>
          </View>
        </View>
      ) : null}

      {activeTab === "review" ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ padding: 16, paddingBottom: Math.max(insets.bottom, 8) + 20 }}
        >
          {reviews.length === 0 ? (
            <View className="items-center rounded-[20px] bg-surface px-6 py-14 shadow-card android:elevation-sm">
              <View className="h-12 w-12 items-center justify-center rounded-full bg-muted">
                <Star size={22} color="#C9C2BD" />
              </View>
              <Text className="mt-3 text-body font-extrabold text-foreground">Chưa có đánh giá</Text>
              <Text className="mt-1 text-center text-caption leading-[18px] text-muted-foreground">
                Quán này chưa nhận được đánh giá nào từ khách hàng.
              </Text>
            </View>
          ) : (
            <>
              <View className="flex-row items-center gap-4 rounded-[20px] bg-surface p-4 shadow-card android:elevation-sm">
                <View>
                  <View className="flex-row items-end">
                    <Text className="text-hero-lg font-extrabold leading-[44px] text-foreground">
                      {restaurant.rating}
                    </Text>
                    <Text className="mb-[7px] ml-0.5 text-caption font-bold text-subtle-foreground">/5</Text>
                  </View>

                  <View className="mt-1 flex-row items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        size={12}
                        color="#F4A623"
                        fill={star <= Math.round(restaurant.rating) ? "#F4A623" : "transparent"}
                      />
                    ))}
                  </View>

                  <Text className="mt-1.5 text-[10.5px] font-semibold uppercase tracking-[0.4px] text-subtle-foreground">
                    {restaurant.totalReviews.toLocaleString("vi-VN")} đánh giá
                  </Text>
                </View>

                <View className="h-14 w-px bg-border/70" />

                <View className="flex-1 gap-1.5">
                  {starDistribution.map(({ star, count }) => {
                    const percent = reviews.length === 0 ? 0 : Math.round((count / reviews.length) * 100)
                    return (
                      <View key={star} className="flex-row items-center gap-2">
                        <Text className="w-2.5 text-micro font-bold text-subtle-foreground">{star}</Text>
                        <View className="h-1 flex-1 overflow-hidden rounded-full bg-muted">
                          <View className="h-full rounded-full bg-primary" style={{ width: `${percent}%` }} />
                        </View>
                        <Text className="w-5 text-right text-micro text-subtle-foreground">{count}</Text>
                      </View>
                    )
                  })}
                </View>
              </View>

              <View className="mt-3 overflow-hidden rounded-[20px] bg-surface shadow-card android:elevation-sm">
                <View className="flex-row items-center justify-between px-4 pb-2.5 pt-3.5">
                  <Text className="text-body-sm font-extrabold text-foreground">Nhận xét gần đây</Text>
                  <Text className="text-label text-muted-foreground">{reviews.length} nhận xét</Text>
                </View>

                {reviews.map((review) => (
                  <View key={review._id} className="border-t border-border/50 px-4 py-3.5">
                    <View className="flex-row items-center gap-2.5">
                      <View className="h-9 w-9 items-center justify-center rounded-full bg-muted">
                        <Text className="text-body-sm font-extrabold text-muted-foreground">
                          {review.customerName.charAt(0)}
                        </Text>
                      </View>

                      <View className="min-w-0 flex-1">
                        <Text numberOfLines={1} className="text-body-sm font-bold text-foreground">
                          {review.customerName}
                        </Text>
                        <View className="mt-0.5 flex-row items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              size={10}
                              color="#F4A623"
                              fill={star <= review.rating ? "#F4A623" : "transparent"}
                            />
                          ))}
                        </View>
                      </View>

                      <Text className="text-[10.5px] text-placeholder">{review.createdAt}</Text>
                    </View>

                    <Text className="mt-2 text-[12.5px] leading-[19px] text-muted-foreground">
                      {review.comment}
                    </Text>
                  </View>
                ))}
              </View>
            </>
          )}
        </ScrollView>
      ) : null}

      {cartCount > 0 ? (
        <View
          className="absolute bottom-0 left-0 right-0 flex-row items-center gap-3 border-t border-border bg-surface px-4 pt-3"
          style={{ paddingBottom: Math.max(insets.bottom, 10) }}
        >
          <View className="h-11 w-11 items-center justify-center rounded-full bg-primary/10">
            <ShoppingCart size={20} color="#F97316" />
            <View className="absolute -right-0.5 -top-0.5 h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1">
              <Text className="text-micro font-bold text-white">{cartCount}</Text>
            </View>
          </View>

          <View className="min-w-0 flex-1">
            <Text className="text-body-lg font-extrabold text-primary">
              {cartTotal.toLocaleString("vi-VN")}đ
            </Text>
            <Text className="text-label text-muted-foreground">{cartCount} món đã chọn</Text>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Xem giỏ hàng"
            className="rounded-full bg-primary px-5 py-2.5 active:opacity-70"
          >
            <Text className="text-body font-bold text-white">Xem giỏ hàng</Text>
          </Pressable>
        </View>
      ) : null}

      {/* Quán tạm nghỉ: lớp phủ chặn mọi tương tác bên dưới nhưng vẫn để nội dung đọc được */}
      {!isActive ? (
        <View className="absolute inset-0 z-10 items-center justify-center bg-scrim/40 px-10">
          <View
            accessible
            accessibilityLiveRegion="polite"
            className="rounded-[18px] bg-surface px-5 py-4 shadow-card android:elevation-sm"
          >
            <Text className="text-center text-body font-extrabold text-foreground">
              Quán đang tạm nghỉ
            </Text>
            <Text className="mt-1 text-center text-caption leading-[18px] text-muted-foreground">
              Quán chưa nhận đơn. Bạn vẫn xem được thực đơn và đánh giá.
            </Text>
          </View>
        </View>
      ) : null}

      {/* Nút quay lại nổi trên cùng: khi quán tạm nghỉ đây là thứ duy nhất còn bấm được.
          top phải bằng cụm icon tìm kiếm/chia sẻ (top-5 = 20) để 3 nút thẳng hàng.
          Dùng insets.top thủ công vì phần tử absolute không nhận padding top của SafeAreaView. */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Quay lại"
        hitSlop={10}
        onPress={() => router.back()}
        style={{ top: insets.top + 20 }}
        className="absolute left-4 z-20 h-10 w-10 items-center justify-center rounded-full bg-white/90 active:opacity-70"
      >
        <ChevronLeft size={22} color="#2D211D" />
      </Pressable>

      <FoodOptionSheet
        food={sheetFood}
        groups={sheetGroups}
        selectedOptions={sheetOptions}
        quantity={sheetQuantity}
        unitPrice={sheetUnitPrice}
        missingRequired={sheetMissingRequired}
        bottomInset={insets.bottom}
        onToggleOption={toggleSheetOption}
        onChangeQuantity={setSheetQuantity}
        onClose={() => setSheetFood(null)}
        onConfirm={() => {
          if (!sheetFood) return
          addCartLine(sheetFood._id, sheetOptions, sheetQuantity)
          setSheetFood(null)
        }}
      />
    </SafeAreaView>
  )
}

