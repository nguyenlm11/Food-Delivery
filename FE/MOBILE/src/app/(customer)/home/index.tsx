import { useState } from "react"
import { Pressable, ScrollView, View } from "react-native"
import { Image } from "expo-image"
import { ChevronDown, ChevronRight, Clock3, MapPin, Search, SlidersHorizontal, Star, Utensils, type LucideIcon, Bell } from "lucide-react-native"
import { useCssElement } from "nativewind"
import Animated, { useAnimatedReaction, useAnimatedRef, useAnimatedStyle, useScrollOffset, useSharedValue, withTiming } from "react-native-reanimated"
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context"
import { Text } from "../../../shared/ui/text"
import { useCustomerTabScroll } from "../../../features/customer/components/customer-tab-visibility"
import { router } from "expo-router"

// NOTE(BE): Danh mục thật lấy từ GET /categories: { name, slug, iconImage }.
// Hiện chưa nối API nên dùng ảnh minh hoạ tạm; khi nối sẽ đổi sang ảnh iconImage.
const categories = [
  { name: "Cơm", image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=300&auto=format&fit=crop&q=80" },
  { name: "Bún, phở", image: "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=300&auto=format&fit=crop&q=80" },
  { name: "Đồ uống", image: "https://images.unsplash.com/photo-1544145945-f90425340c7e?w=300&auto=format&fit=crop&q=80" },
  { name: "Ăn vặt", image: "https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=300&auto=format&fit=crop&q=80" },
  { name: "Món thịt", image: "https://images.unsplash.com/photo-1600891964092-4316c288032e?w=300&auto=format&fit=crop&q=80" },
  { name: "Ăn lành", image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=300&auto=format&fit=crop&q=80" },
  { name: "Tráng miệng", image: "https://images.unsplash.com/photo-1551024506-0bccd828d307?w=300&auto=format&fit=crop&q=80" },
  { name: "Món khác", image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=300&auto=format&fit=crop&q=80" },
]

// NOTE(BE): GET /restaurants trả name, description, logoImage, coverImage, address, openTime...
// Chưa có rating, thời gian giao dự kiến hay khoảng cách. Các số dưới đây là giá trị tạm để dựng UI.
const featuredRestaurants = [
  {
    _id: "rest-1",
    name: "Bếp Nhà · Cơm ngon mỗi ngày",
    cuisine: "Cơm Việt · Món nhà làm",
    rating: "4.8",
    distance: "1.2 km",
    time: "20–30 phút",
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800&auto=format&fit=crop&q=80",
    offer: "Giảm 25.000đ",
  },
  {
    _id: "rest-2",
    name: "The Burger Corner",
    cuisine: "Burger · Đồ ăn nhanh",
    rating: "4.7",
    distance: "1.8 km",
    time: "25–35 phút",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&auto=format&fit=crop&q=80",
    offer: "Ưu đãi đến 30%",
  },
  {
    _id: "rest-3",
    name: "Pizza & Friends",
    cuisine: "Pizza · Món Ý",
    rating: "4.9",
    distance: "2.1 km",
    time: "25–40 phút",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&auto=format&fit=crop&q=80",
    offer: "Giảm 20.000đ",
  },
]

// NOTE(BE): GET /foods?restaurantId= trả name, description, platformPrice, image.
const popularFoods = [
  {
    name: "Burger bò phô mai",
    restaurant: "The Burger Corner",
    price: "59.000đ",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&auto=format&fit=crop&q=80",
  },
  {
    name: "Salad rau củ tươi",
    restaurant: "Bếp Nhà",
    price: "45.000đ",
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&auto=format&fit=crop&q=80",
  },
  {
    name: "Pizza phô mai",
    restaurant: "Pizza & Friends",
    price: "89.000đ",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&auto=format&fit=crop&q=80",
  },
]

// NOTE(BE): "Đặt lại món cũ" sẽ lấy từ GET /orders/me (đơn đã giao). Hiện là dữ liệu tạm.
const recentOrders = [
  { name: "Cơm gà xối mỡ", restaurant: "Bếp Nhà", price: "49.000đ", image: featuredRestaurants[0].image },
  { name: "Burger bò phô mai", restaurant: "The Burger Corner", price: "59.000đ", image: featuredRestaurants[1].image },
  { name: "Pizza hải sản", restaurant: "Pizza & Friends", price: "99.000đ", image: featuredRestaurants[2].image },
]

const nearbyRestaurants = [
  {
    _id: featuredRestaurants[0]._id,
    name: "Bếp Nhà · Cơm ngon mỗi ngày",
    cuisine: "Cơm Việt · Món nhà làm",
    rating: "4.8",
    distance: "1.2 km",
    time: "20–30 phút",
    image: featuredRestaurants[0].image,
    offer: "Giảm 25.000đ",
  },
  {
    _id: featuredRestaurants[1]._id,
    name: "The Burger Corner",
    cuisine: "Burger · Đồ ăn nhanh",
    rating: "4.7",
    distance: "1.8 km",
    time: "25–35 phút",
    image: featuredRestaurants[1].image,
    offer: "Ưu đãi đến 30%",
  },
  {
    _id: featuredRestaurants[2]._id,
    name: "Pizza & Friends",
    cuisine: "Pizza · Món Ý",
    rating: "4.9",
    distance: "2.1 km",
    time: "25–40 phút",
    image: featuredRestaurants[2].image,
    offer: "Giảm 20.000đ",
  },
]

// NOTE(BE): Chưa có API tìm kiếm. Màn Search riêng sẽ làm sau; hiện chỉ dựng UI thanh search.

// NOTE(BE): Chip lọc chỉ là UI; chưa có API lọc nên bấm chưa thay đổi gì.
const filterChips = ["Lọc theo", "Dưới 18.000đ", "Từ 4.4", "Ẩm thực", "Phí giao hàng"]

const HomeScreen = () => {
  const insets = useSafeAreaInsets()
  const tabScrollHandler = useCustomerTabScroll()

  // Hàng chip lọc hiện sau khi cuộn xuống ~80px, ẩn khi về đầu trang.
  // Đọc offset song song với handler tab bar thay vì lồng hai handler.
  const scrollRef = useAnimatedRef<Animated.ScrollView>()
  const scrollOffset = useScrollOffset(scrollRef)
  const chipsShown = useSharedValue(0)

  useAnimatedReaction(
    () => scrollOffset.get() > 80,
    (passedThreshold) => {
      chipsShown.set(withTiming(passedThreshold ? 1 : 0, { duration: 180 }))
    }
  )

  const chipsStyle = useAnimatedStyle(() => ({
    opacity: chipsShown.get(),
    transform: [{ translateY: (1 - chipsShown.get()) * -8 }],
  }))

  return (
    <SafeAreaView edges={["top", "left", "right"]} className="flex-1 bg-white">
      <Animated.ScrollView
        ref={scrollRef}
        onScroll={tabScrollHandler}
        scrollEventThrottle={16}
        stickyHeaderIndices={[0]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={{ paddingBottom: 88 + Math.max(insets.bottom, 8) + 20 }}
      >
        {/* Header theo bố cục tham khảo, giữ palette Foodie */}
        <View className="bg-white pb-3">
          {/* Khối cam bo góc dưới, thanh search nằm đúng ranh giới */}
          <View className="bg-primary px-5 py-10">
            <View className="flex-row items-center">
              <Pressable
                accessibilityRole="button"
                hitSlop={10}
                className="h-8 w-8 items-center justify-center pl-2"
              >
                <HomeIcon icon={MapPin} size={25} color="#FFFFFF" />
              </Pressable>

              <View className="min-w-0 flex-1 pl-2">
                <Text className="text-sm font-medium text-white/80">Giao đến</Text>
                <Pressable className="flex-row items-center">
                  <Text numberOfLines={1} className="text-xl font-extrabold text-white">
                    S1.03 Vinhome Grand Park
                  </Text>
                  <HomeIcon icon={ChevronDown} size={16} color="#FFFFFF" />
                </Pressable>
              </View>

              <Pressable
                accessibilityRole="button"
                className="h-10 w-10 items-center justify-center rounded-full bg-white/20 active:opacity-70"
              >
                <HomeIcon icon={Bell} size={19} color="#FFFFFF" />
              </Pressable>
            </View>
          </View>

          {/* Search: nằm giữa ranh giới cam/trắng. Chỉ là UI, sau này bấm vào sẽ chuyển sang màn Search */}
          <Pressable
            accessibilityRole="search"
            accessibilityLabel="Tìm món ăn, nhà hàng"
            className="-mt-7 mx-5 h-14 flex-row items-center rounded-full bg-muted pl-4 pr-2 active:opacity-80"
          >
            <HomeIcon icon={Search} size={21} color="#756A66" />
            <Text numberOfLines={1} className="ml-3 flex-1 text-body font-medium text-placeholder">
              Bạn đang thèm gì nào?
            </Text>
          </Pressable>

          {/* Hàng chip lọc: hiện khi cuộn xuống. Giai đoạn này chỉ là UI. */}
          <Animated.View style={chipsStyle} className="mt-3">
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
            >
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Bộ lọc"
                className="h-9 w-9 items-center justify-center rounded-full border border-border bg-white active:opacity-70"
              >
                <HomeIcon icon={SlidersHorizontal} size={16} color="#2D211D" />
              </Pressable>

              {filterChips.map((chip) => (
                <Pressable
                  key={chip}
                  accessibilityRole="button"
                  accessibilityLabel={chip}
                  className="h-9 flex-row items-center rounded-full border border-border bg-white px-3.5 active:opacity-70"
                >
                  <Text className="text-caption font-semibold text-foreground">{chip}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </Animated.View>
        </View>

        {/* Danh mục: cuộn ngang, ngay dưới header */}
        <View className="pt-5">
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20, gap: 14 }}
          >
            {categories.map((category) => (
              <Pressable
                key={category.name}
                accessibilityRole="button"
                accessibilityLabel={category.name}
                className="w-[68px] items-center active:opacity-60"
              >
                <View className="h-[64px] w-[64px] overflow-hidden rounded-full border border-border bg-muted">
                  <Image
                    source={{ uri: category.image }}
                    contentFit="cover"
                    cachePolicy="memory-disk"
                    accessible={false}
                    style={{ width: "100%", height: "100%" }}
                  />
                </View>
                <Text numberOfLines={2} className="mt-2 text-center text-label font-semibold text-foreground">
                  {category.name}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {/* Banner khuyến mãi: thu nhỏ, đặt dưới danh mục */}
        <View className="mx-5 mt-5 h-[140px] overflow-hidden rounded-[22px] border border-primary-hover bg-primary-hover">
          <Image
            source={{ uri: featuredRestaurants[1].image }}
            contentFit="cover"
            style={{ position: "absolute", width: "100%", height: "100%" }}
          />
          <View className="absolute inset-0 bg-black/55" />

          <View className="flex-1 justify-center px-5">
            <View className="self-start rounded-full bg-[#FFB15F] px-3 py-1">
              <Text className="text-fine font-extrabold tracking-wider text-[#57240D]">
                DEAL NGON MỖI NGÀY
              </Text>
            </View>

            <Text className="mt-2 text-display-sm font-black leading-[27px] text-white">
              Ăn ngon thả ga, giảm đến 30%
            </Text>

            <View className="mt-2.5 self-start rounded-full bg-surface px-3.5 py-1.5">
              <Text className="text-micro font-extrabold text-primary">Khám phá ưu đãi</Text>
            </View>
          </View>
        </View>

        {/* Đặt lại món cũ */}
        <View className="pt-7">
          <SectionHeading title="Món ăn đã từng ăn" subtitle="Đặt nhanh món bạn đã từng ăn" />

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20, gap: 12, paddingBottom: 5 }}
          >
            {recentOrders.map((order) => (
              <View
                key={order.name}
                className="w-[190px] flex-row items-center gap-3 rounded-[18px] border border-border bg-surface p-2.5 shadow-card android:elevation-sm"
              >
                <FoodImage uri={order.image} label={order.name} height={56} width={56} radius={14} />

                <View className="min-w-0 flex-1">
                  <Text numberOfLines={1} className="text-caption font-extrabold text-foreground">
                    {order.name}
                  </Text>
                  <Text numberOfLines={1} className="mt-0.5 text-micro text-muted-foreground">
                    {order.restaurant}
                  </Text>
                  <Text className="mt-1 text-caption font-extrabold text-primary">{order.price}</Text>
                </View>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Quán ăn nổi bật */}
        <View className="pt-7">
          <SectionHeading title="Quán ăn nổi bật" subtitle="Những địa điểm được gợi ý cho bạn" />

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20, gap: 14, paddingBottom: 5 }}
          >
            {featuredRestaurants.map((restaurant) => (
              <Pressable
                key={restaurant.name}
                accessibilityRole="button"
                accessibilityLabel={`Xem quán ${restaurant.name}`}
                onPress={() =>
                  router.push({
                    pathname: "/restaurant/[restaurantId]",
                    params: { restaurantId: restaurant._id },
                  })
                }
                className="w-[270px] overflow-hidden rounded-[22px] border border-border bg-surface active:opacity-80 shadow-card android:elevation-sm"
              >
                <View>
                  <FoodImage uri={restaurant.image} label={restaurant.name} height={158} radius={0} />
                  <View className="absolute bottom-3 left-3 flex-row items-center rounded-full bg-surface px-2.5 py-1.5">
                    <HomeIcon icon={Star} size={13} color="#F4A623" />
                    <Text className="ml-1 text-label font-extrabold text-foreground">
                      {restaurant.rating}
                    </Text>
                  </View>
                </View>

                <View className="p-3.5">
                  <Text numberOfLines={1} className="text-subtitle font-extrabold text-foreground">
                    {restaurant.name}
                  </Text>
                  <Text numberOfLines={1} className="mt-1 text-label text-muted-foreground">
                    {restaurant.cuisine}
                  </Text>

                  <View className="mt-2.5 flex-row items-center">
                    <HomeIcon icon={Clock3} size={13} color="#756A66" />
                    <Text className="ml-1 text-label text-muted-foreground">{restaurant.time}</Text>
                    <View className="mx-2 h-1 w-1 rounded-full bg-placeholder" />
                    <Text className="text-label text-muted-foreground">{restaurant.distance}</Text>
                  </View>
                </View>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {/* Món ngon phải thử */}
        <View className="pt-7">
          <SectionHeading title="Món ngon phải thử" subtitle="Lựa chọn hấp dẫn dành cho bạn" />

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20, gap: 13, paddingBottom: 5 }}
          >
            {popularFoods.map((food) => (
              <View
                key={food.name}
                className="w-[166px] overflow-hidden rounded-[21px] border border-border bg-surface shadow-card android:elevation-sm"
              >
                <FoodImage uri={food.image} label={food.name} height={142} radius={0} />

                <View className="p-3">
                  <Text numberOfLines={2} className="min-h-[40px] text-body-sm font-bold leading-5 text-foreground">
                    {food.name}
                  </Text>
                  <Text numberOfLines={1} className="mt-1 text-micro text-muted-foreground">
                    {food.restaurant}
                  </Text>

                  <View className="mt-3 flex-row items-center justify-between border-t border-border pt-2.5">
                    <Text className="text-subtitle font-extrabold text-primary">{food.price}</Text>
                    <View className="h-7 w-7 items-center justify-center rounded-full bg-primary">
                      <Text className="text-section font-medium leading-6 text-white">+</Text>
                    </View>
                  </View>
                </View>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Gần bạn */}
        <View className="pt-7">
          <SectionHeading title="Gần bạn có gì?" subtitle="Khám phá thêm những quán ăn quanh đây" />

          <View className="mx-5">
            {nearbyRestaurants.map((restaurant) => (
              <Pressable
                key={restaurant.name}
                accessibilityRole="button"
                accessibilityLabel={`Xem quán ${restaurant.name}`}
                onPress={() =>
                  router.push({
                    pathname: "/restaurant/[restaurantId]",
                    params: { restaurantId: restaurant._id },
                  })
                }
                className="mb-3 flex-row gap-3 rounded-[20px] border border-border bg-surface p-3 active:opacity-80 shadow-card android:elevation-sm"
              >
                <FoodImage uri={restaurant.image} label={restaurant.name} height={108} width={112} radius={15} />

                <View className="min-w-0 flex-1 justify-center">
                  <Text numberOfLines={2} className="text-body-sm font-extrabold leading-[19px] text-foreground">
                    {restaurant.name}
                  </Text>

                  <Text numberOfLines={1} className="mt-1 text-label text-muted-foreground">
                    {restaurant.cuisine}
                  </Text>

                  <View className="mt-2 flex-row items-center">
                    <HomeIcon icon={Star} size={13} color="#F4A623" />
                    <Text className="ml-1 text-label font-bold text-foreground">{restaurant.rating}</Text>
                    <Text numberOfLines={1} className="ml-2 flex-1 text-micro text-muted-foreground">
                      {restaurant.distance} · {restaurant.time}
                    </Text>
                  </View>

                  <View className="mt-2 self-start rounded-md border border-primary/30 bg-primary/10 px-2 py-1">
                    <Text className="text-micro font-bold text-primary">{restaurant.offer}</Text>
                  </View>
                </View>

                <View className="justify-center">
                  <HomeIcon icon={ChevronRight} size={18} color="#B8B0AD" />
                </View>
              </Pressable>
            ))}
          </View>
        </View>
      </Animated.ScrollView>
    </SafeAreaView>
  )
}

const SectionHeading = ({
  title,
  subtitle,
  icon,
}: {
  title: string
  subtitle: string
  icon?: LucideIcon
}) => {
  return (
    <View className="mb-4 flex-row items-start justify-between px-5">
      <View className="min-w-0 flex-1">
        <View className="flex-row items-center gap-2">
          <Text className="text-section font-extrabold text-foreground">{title}</Text>
          {icon ? <HomeIcon icon={icon} size={19} color="#F97316" /> : null}
        </View>
        <Text className="mt-1 text-caption text-muted-foreground">{subtitle}</Text>
      </View>

      <Pressable className="mt-1 flex-row items-center gap-0.5" accessibilityRole="button" accessibilityLabel={`Xem tất cả ${title}`}>
        <Text className="text-caption font-semibold text-primary">Xem tất cả</Text>
        <HomeIcon icon={ChevronRight} size={14} color="#F97316" />
      </Pressable>
    </View>
  )
}

const HomeIcon = ({
  icon,
  size = 20,
  color = "#F97316",
}: {
  icon: LucideIcon
  size?: number
  color?: string
}) => {
  return useCssElement(
    icon,
    {
      size,
      color,
      strokeWidth: 1.9,
      accessible: false,
    },
    { className: "style" }
  )
}

const FoodImage = ({
  uri,
  label,
  height,
  width = "100%",
  radius = 12,
}: {
  uri: string
  label: string
  height: number
  width?: number | `${number}%`
  radius?: number
}) => {
  const [failed, setFailed] = useState(false)

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={failed ? `${label}. Không tải được ảnh minh họa` : `${label}. Ảnh minh họa`}
      className="overflow-hidden bg-muted"
      style={{ height, width, borderRadius: radius }}
    >
      <View className="absolute inset-0 items-center justify-center gap-2">
        <HomeIcon icon={Utensils} size={25} color="#B8AA9C" />
        <Text className="text-micro text-subtle-foreground">
          {failed ? "Ảnh chưa khả dụng" : "Ảnh minh họa"}
        </Text>
      </View>

      {!failed ? (
        <Image
          source={{ uri }}
          contentFit="cover"
          cachePolicy="memory-disk"
          accessible={false}
          style={{ width: "100%", height: "100%" }}
          onError={() => setFailed(true)}
        />
      ) : null}
    </View>
  )
}

export default HomeScreen
